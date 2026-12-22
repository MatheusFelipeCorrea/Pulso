const { EXCHANGE, DLQ, ALL_QUEUES, queueName } = require('./queues');

const assertTopology = async (channel) => {
    const dlq = queueName(DLQ);

    await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
    await channel.assertQueue(dlq, { durable: true });

    for (const base of ALL_QUEUES) {
        const name = queueName(base);
        await channel.assertQueue(name, {
            durable: true,
            arguments: {
                'x-dead-letter-exchange': '',
                'x-dead-letter-routing-key': dlq,
            },
        });
        await channel.bindQueue(name, EXCHANGE, name);
    }

    return { exchange: EXCHANGE, queues: ALL_QUEUES.length, dlq };
};

module.exports = { assertTopology };
