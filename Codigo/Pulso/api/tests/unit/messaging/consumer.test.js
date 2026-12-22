jest.mock('../../../src/config/env', () => ({ AMQP_QUEUE_PREFIX: 'dev' }));
jest.mock('../../../src/messaging/amqpConnection', () => ({ onReady: jest.fn() }));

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
