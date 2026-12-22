jest.mock('../../src/config/env', () => ({ ...jest.requireActual('../../src/config/env'), AMQP_QUEUE_PREFIX: 'test' }));
jest.mock('../../src/messaging/amqpConnection', () => ({
    isReady: jest.fn(),
    getPublishChannel: jest.fn(),
    onReady: jest.fn(),
}));
jest.mock('../../src/jobs/debtAlertJob', () => ({ runDebtAlertJob: jest.fn() }));
// Idempotência persistente (PULSO-TASK-225) sem banco real: tabela mensagens_processadas em memória.
jest.mock('../../src/config/database', () => {
    const rows = new Map();
    return {
        mensagemProcessada: {
            findUnique: jest.fn(async ({ where }) => rows.get(where.id) ?? null),
            upsert: jest.fn(async ({ where, create }) => {
                rows.set(where.id, { processadoEm: new Date(), ...create });
            }),
            deleteMany: jest.fn(async () => ({ count: 0 })),
        },
    };
});

const connection = require('../../src/messaging/amqpConnection');
const { runDebtAlertJob } = require('../../src/jobs/debtAlertJob');
const { dispatchJob, registerJobConsumers } = require('../../src/jobs/dispatcher');
const { JOB_QUEUES } = require('../../src/messaging/queues');

/** Broker em memória: guarda publicações e entrega ao consumidor registrado. */
const createFakeBroker = () => {
    const published = [];
    const channel = {
        publish: jest.fn((exchange, routingKey, content, properties, cb) => {
            published.push({ routingKey, content, properties });
            cb?.(null);
            return true;
        }),
        ack: jest.fn(),
        nack: jest.fn(),
        consume: jest.fn(),
    };
    return { channel, published };
};

describe('jobs via fila (broker mockado)', () => {
    beforeEach(() => jest.clearAllMocks());

    it('sem broker o job roda localmente como antes', async () => {
        connection.isReady.mockReturnValue(false);
        runDebtAlertJob.mockResolvedValue({ criadas: 1, verificadas: 2 });

        await expect(dispatchJob(JOB_QUEUES.DEBT_ALERT)).resolves.toEqual({ criadas: 1, verificadas: 2 });
    });

    it('com broker publica, e o consumidor executa o job uma única vez por mensagem', async () => {
        const { channel, published } = createFakeBroker();
        connection.isReady.mockReturnValue(true);
        connection.getPublishChannel.mockReturnValue(channel);
        connection.onReady.mockImplementation((handler) => handler(channel));
        runDebtAlertJob.mockResolvedValue({ criadas: 1 });

        registerJobConsumers();
        const result = await dispatchJob(JOB_QUEUES.DEBT_ALERT);

        expect(result.queued).toBe(true);
        expect(runDebtAlertJob).not.toHaveBeenCalled();
        expect(published[0].routingKey).toBe('test.debt-alert');

        const consumeCall = channel.consume.mock.calls.find(([queue]) => queue === 'test.debt-alert');
        const onMessage = consumeCall[1];
        const message = { content: published[0].content, properties: published[0].properties };

        await onMessage(message);
        await onMessage(message);

        expect(runDebtAlertJob).toHaveBeenCalledTimes(1);
        expect(channel.ack).toHaveBeenCalledTimes(2);
    });
});
