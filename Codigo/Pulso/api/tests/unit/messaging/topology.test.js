jest.mock('../../../src/config/env', () => ({ AMQP_QUEUE_PREFIX: 'dev' }));

const { assertTopology } = require('../../../src/messaging/topology');
const { ALL_QUEUES, EXCHANGE, queueName } = require('../../../src/messaging/queues');

const createChannel = () => ({
    assertExchange: jest.fn().mockResolvedValue({}),
    assertQueue: jest.fn().mockResolvedValue({}),
    bindQueue: jest.fn().mockResolvedValue({}),
});

describe('messaging/topology', () => {
    it('cataloga 16 filas de jobs e 4 de eventos', () => {
        expect(ALL_QUEUES).toHaveLength(20);
        expect(new Set(ALL_QUEUES).size).toBe(20);
    });

    it('aplica o prefixo do ambiente no nome da fila', () => {
        expect(queueName('budget-alert')).toBe('dev.budget-alert');
        expect(queueName('budget-alert', 'prod')).toBe('prod.budget-alert');
    });

    it('declara exchange, DLQ e todas as filas com dead-letter apontando para a DLQ', async () => {
        const channel = createChannel();

        const result = await assertTopology(channel);

        expect(channel.assertExchange).toHaveBeenCalledWith(EXCHANGE, 'topic', { durable: true });
        expect(channel.assertQueue).toHaveBeenCalledWith('dev.dlq', { durable: true });
        expect(channel.assertQueue).toHaveBeenCalledTimes(21);
        expect(channel.assertQueue).toHaveBeenCalledWith('dev.debt-alert', {
            durable: true,
            arguments: { 'x-dead-letter-exchange': '', 'x-dead-letter-routing-key': 'dev.dlq' },
        });
        expect(channel.bindQueue).toHaveBeenCalledTimes(20);
        expect(channel.bindQueue).toHaveBeenCalledWith('dev.event.email', EXCHANGE, 'dev.event.email');
        expect(result).toEqual({ exchange: EXCHANGE, queues: 20, dlq: 'dev.dlq' });
    });
});
