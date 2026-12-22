jest.mock('../../../src/config/env', () => ({ AMQP_QUEUE_PREFIX: 'dev' }));
jest.mock('../../../src/messaging/amqpConnection', () => ({ onReady: jest.fn() }));
jest.mock('../../../src/config/database', () => ({}));

const { createMessageHandler, RETRY_HEADER } = require('../../../src/messaging/consumer');
const { createIdempotencyStore } = require('../../../src/messaging/idempotency');
const { EXCHANGE } = require('../../../src/messaging/queues');

const createChannel = () => ({ ack: jest.fn(), nack: jest.fn(), publish: jest.fn() });
const message = (payload, { messageId = 'm-1', retries } = {}) => ({
    content: Buffer.from(typeof payload === 'string' ? payload : JSON.stringify(payload)),
    properties: { messageId, headers: retries === undefined ? {} : { [RETRY_HEADER]: retries } },
});

describe('messaging/consumer', () => {
    it('confirma a mensagem após o handler concluir', async () => {
        const channel = createChannel();
        const handler = jest.fn().mockResolvedValue(undefined);
        const onMessage = createMessageHandler(channel, 'debt-alert', handler, { store: createIdempotencyStore() });

        const msg = message({ x: 1 });
        await onMessage(msg);

        expect(handler).toHaveBeenCalledWith({ x: 1 }, { messageId: 'm-1', retries: 0 });
        expect(channel.ack).toHaveBeenCalledWith(msg);
    });

    it('não reprocessa mensagem já concluída (idempotência)', async () => {
        const channel = createChannel();
        const handler = jest.fn().mockResolvedValue(undefined);
        const onMessage = createMessageHandler(channel, 'debt-alert', handler, { store: createIdempotencyStore() });

        await onMessage(message({}));
        await onMessage(message({}));

        expect(handler).toHaveBeenCalledTimes(1);
        expect(channel.ack).toHaveBeenCalledTimes(2);
    });

    it('republica com contador de tentativas quando o handler falha', async () => {
        const channel = createChannel();
        const handler = jest.fn().mockRejectedValue(new Error('boom'));
        const onMessage = createMessageHandler(channel, 'debt-alert', handler, {
            maxRetries: 3,
            retryDelays: [0],
            store: createIdempotencyStore(),
        });

        const msg = message({}, { retries: 1 });
        await onMessage(msg);

        const [exchange, routingKey, , options] = channel.publish.mock.calls[0];
        expect(exchange).toBe(EXCHANGE);
        expect(routingKey).toBe('dev.debt-alert');
        expect(options.headers[RETRY_HEADER]).toBe(2);
        expect(channel.ack).toHaveBeenCalledWith(msg);
        expect(channel.nack).not.toHaveBeenCalled();
    });

    it('envia para a DLQ ao exceder o limite de tentativas', async () => {
        const channel = createChannel();
        const handler = jest.fn().mockRejectedValue(new Error('boom'));
        const onMessage = createMessageHandler(channel, 'debt-alert', handler, {
            maxRetries: 3,
            store: createIdempotencyStore(),
        });

        const msg = message({}, { retries: 3 });
        await onMessage(msg);

        expect(channel.publish).not.toHaveBeenCalled();
        expect(channel.nack).toHaveBeenCalledWith(msg, false, false);
    });

    it('envia payload inválido direto para a DLQ', async () => {
        const channel = createChannel();
        const handler = jest.fn();
        const onMessage = createMessageHandler(channel, 'debt-alert', handler, { store: createIdempotencyStore() });

        const msg = message('{invalido');
        await onMessage(msg);

        expect(handler).not.toHaveBeenCalled();
        expect(channel.nack).toHaveBeenCalledWith(msg, false, false);
    });
});

describe('messaging/consumer — retry com atraso crescente (PULSO-TASK-225)', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('só republica depois do atraso da tentativa e mantém a mensagem sem ack até lá', async () => {
        const channel = createChannel();
        const handler = jest.fn().mockRejectedValue(new Error('boom'));
        const onMessage = createMessageHandler(channel, 'debt-alert', handler, {
            maxRetries: 3,
            retryDelays: [1000, 5000, 20000],
            store: createIdempotencyStore(),
        });

        const msg = message({}, { retries: 1 });
        await onMessage(msg);

        expect(channel.publish).not.toHaveBeenCalled();
        expect(channel.ack).not.toHaveBeenCalled();

        jest.advanceTimersByTime(4999);
        expect(channel.publish).not.toHaveBeenCalled();

        jest.advanceTimersByTime(1);
        expect(channel.publish).toHaveBeenCalledTimes(1);
        expect(channel.publish.mock.calls[0][3].headers[RETRY_HEADER]).toBe(2);
        expect(channel.ack).toHaveBeenCalledWith(msg);
    });

    it('usa o último atraso quando as tentativas passam do tamanho da lista', async () => {
        const channel = createChannel();
        const onMessage = createMessageHandler(channel, 'debt-alert', jest.fn().mockRejectedValue(new Error('x')), {
            maxRetries: 5,
            retryDelays: [100, 200],
            store: createIdempotencyStore(),
        });

        await onMessage(message({}, { retries: 4 }));
        jest.advanceTimersByTime(199);
        expect(channel.publish).not.toHaveBeenCalled();
        jest.advanceTimersByTime(1);
        expect(channel.publish).toHaveBeenCalledTimes(1);
    });

    it('devolve a mensagem à fila (nack requeue) se a republicação falhar', async () => {
        const channel = createChannel();
        channel.publish.mockImplementation(() => {
            throw new Error('canal fechado');
        });
        const onMessage = createMessageHandler(channel, 'debt-alert', jest.fn().mockRejectedValue(new Error('x')), {
            retryDelays: [10],
            store: createIdempotencyStore(),
        });

        const msg = message({});
        await onMessage(msg);
        jest.advanceTimersByTime(10);

        expect(channel.nack).toHaveBeenCalledWith(msg, false, true);
    });
});

describe('messaging/consumer — idempotência assíncrona e persistente (PULSO-TASK-225)', () => {
    it('aceita store assíncrono e só marca a mensagem depois de processar', async () => {
        const channel = createChannel();
        const store = { has: jest.fn().mockResolvedValue(false), mark: jest.fn().mockResolvedValue(undefined) };
        const onMessage = createMessageHandler(channel, 'debt-alert', jest.fn().mockResolvedValue(undefined), { store });

        await onMessage(message({ a: 1 }));

        expect(store.has).toHaveBeenCalledWith('m-1');
        expect(store.mark).toHaveBeenCalledWith('m-1', 'debt-alert');
    });

    it('não marca a mensagem quando o handler falha', async () => {
        const channel = createChannel();
        const store = { has: jest.fn().mockResolvedValue(false), mark: jest.fn() };
        const onMessage = createMessageHandler(channel, 'debt-alert', jest.fn().mockRejectedValue(new Error('x')), {
            retryDelays: [0],
            store,
        });

        await onMessage(message({}));

        expect(store.mark).not.toHaveBeenCalled();
    });
});