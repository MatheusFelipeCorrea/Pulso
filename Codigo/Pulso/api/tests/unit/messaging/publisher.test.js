jest.mock('../../../src/config/env', () => ({ AMQP_QUEUE_PREFIX: 'dev' }));
jest.mock('../../../src/messaging/amqpConnection', () => ({
    isReady: jest.fn(),
    getPublishChannel: jest.fn(),
}));

const connection = require('../../../src/messaging/amqpConnection');
const { publishOrRun } = require('../../../src/messaging/publisher');
const { EXCHANGE } = require('../../../src/messaging/queues');

describe('messaging/publishOrRun', () => {
    beforeEach(() => jest.clearAllMocks());

    it('executa localmente quando o broker está indisponível', async () => {
        connection.isReady.mockReturnValue(false);
        const local = jest.fn().mockResolvedValue({ removidas: 2 });

        const result = await publishOrRun('debt-cleanup', { a: 1 }, local);

        expect(local).toHaveBeenCalledWith({ a: 1 });
        expect(result).toEqual({ mode: 'local', result: { removidas: 2 } });
    });

    it('publica na fila dedicada com mensagem persistente quando o broker está pronto', async () => {
        const channel = { publish: jest.fn((ex, key, body, opts, cb) => cb(null)) };
        connection.isReady.mockReturnValue(true);
        connection.getPublishChannel.mockReturnValue(channel);
        const local = jest.fn();

        const result = await publishOrRun('debt-cleanup', { a: 1 }, local, { messageId: 'm-1' });

        expect(local).not.toHaveBeenCalled();
        expect(result).toEqual({ mode: 'queued', queue: 'dev.debt-cleanup', messageId: 'm-1' });
        const [exchange, routingKey, body, options] = channel.publish.mock.calls[0];
        expect(exchange).toBe(EXCHANGE);
        expect(routingKey).toBe('dev.debt-cleanup');
        expect(JSON.parse(body.toString())).toEqual({ a: 1 });
        expect(options).toMatchObject({ persistent: true, messageId: 'm-1', contentType: 'application/json' });
        expect(options.expiration).toBe(String(60 * 60 * 1000)); // TTL da fila de jobs (PULSO-TASK-225)
    });

    it('cai no fallback local quando o broker rejeita a publicação', async () => {
        const channel = { publish: jest.fn((ex, key, body, opts, cb) => cb(new Error('nack'))) };
        connection.isReady.mockReturnValue(true);
        connection.getPublishChannel.mockReturnValue(channel);
        const local = jest.fn().mockResolvedValue('ok');

        const result = await publishOrRun('token-cleanup', {}, local);

        expect(local).toHaveBeenCalled();
        expect(result).toEqual({ mode: 'local', result: 'ok' });
    });
});
