const mockEnv = { AMQP_URL: 'amqps://user:pass@broker/vhost', AMQP_QUEUE_PREFIX: 'dev' };
jest.mock('../../../src/config/env', () => mockEnv);
jest.mock('amqplib', () => ({ connect: jest.fn() }));
jest.mock('../../../src/messaging/topology', () => ({ assertTopology: jest.fn().mockResolvedValue({}) }));

const createFakeConnection = () => {
    const listeners = {};
    return {
        on: jest.fn((event, cb) => {
            listeners[event] = cb;
        }),
        emit: (event, arg) => listeners[event]?.(arg),
        createConfirmChannel: jest.fn().mockResolvedValue({ publish: jest.fn() }),
        createChannel: jest.fn().mockResolvedValue({ prefetch: jest.fn().mockResolvedValue(), consume: jest.fn() }),
        close: jest.fn().mockResolvedValue(),
    };
};

const load = () => {
    jest.resetModules();
    const amqp = require('amqplib');
    const connection = require('../../../src/messaging/amqpConnection');
    return { amqp, connection };
};

describe('messaging/amqpConnection', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        mockEnv.AMQP_URL = 'amqps://user:pass@broker/vhost';
    });

    afterEach(() => jest.useRealTimers());

    it('fica desativado sem AMQP_URL e não tenta conectar', async () => {
        mockEnv.AMQP_URL = undefined;
        const { amqp, connection } = load();

        await expect(connection.connect()).resolves.toBe(false);
        expect(connection.getStatus()).toBe('disabled');
        expect(amqp.connect).not.toHaveBeenCalled();
    });

    it('conecta, cria os dois canais e dispara os handlers de onReady', async () => {
        const { amqp, connection } = load();
        amqp.connect.mockResolvedValue(createFakeConnection());
        const ready = jest.fn();
        connection.onReady(ready);

        await expect(connection.connect()).resolves.toBe(true);

        expect(connection.isReady()).toBe(true);
        expect(connection.getPublishChannel()).toBeTruthy();
        expect(ready).toHaveBeenCalledWith(connection.getConsumeChannel());
        await connection.close();
    });

    it('marca como indisponível e agenda reconexão quando a conexão falha', async () => {
        const { amqp, connection } = load();
        amqp.connect.mockRejectedValueOnce(new Error('ECONNREFUSED'));

        await expect(connection.connect()).resolves.toBe(false);
        expect(connection.getStatus()).toBe('down');

        amqp.connect.mockResolvedValue(createFakeConnection());
        await jest.advanceTimersByTimeAsync(1000);

        expect(amqp.connect).toHaveBeenCalledTimes(2);
        expect(connection.isReady()).toBe(true);
        await connection.close();
    });

    it('reconecta quando a conexão cai depois de estabelecida', async () => {
        const { amqp, connection } = load();
        const first = createFakeConnection();
        amqp.connect.mockResolvedValueOnce(first).mockResolvedValue(createFakeConnection());
        await connection.connect();

        first.emit('close');
        expect(connection.getStatus()).toBe('down');

        await jest.advanceTimersByTimeAsync(1000);
        expect(connection.isReady()).toBe(true);
        await connection.close();
    });
});
