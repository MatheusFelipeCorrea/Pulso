const { randomUUID } = require('crypto');
const logger = require('../utils/logger');
const connection = require('./amqpConnection');
const { EXCHANGE, queueName, ttlFor } = require('./queues');

const PUBLISH_TIMEOUT_MS = 5000;

const publish = (base, payload = {}, { messageId = randomUUID(), headers = {}, expiration } = {}) => {
    const channel = connection.getPublishChannel();
    if (!connection.isReady() || !channel) {
        return Promise.reject(new Error('RabbitMQ indisponível'));
    }

    const routingKey = queueName(base);
    const body = Buffer.from(JSON.stringify(payload));

    return new Promise((resolve, reject) => {
        const timer = setTimeout(
            () => reject(new Error('Tempo esgotado aguardando confirmação do RabbitMQ')),
            PUBLISH_TIMEOUT_MS
        );
        channel.publish(
            EXCHANGE,
            routingKey,
            body,
            {
                persistent: true,
                contentType: 'application/json',
                expiration: String(expiration ?? ttlFor(base)), // TTL por fila (PULSO-TASK-225)
                messageId,
                timestamp: Math.floor(Date.now() / 1000),
                headers,
            },
            (error) => {
                clearTimeout(timer);
                if (error) reject(error);
                else resolve({ queue: routingKey, messageId });
            }
        );
    });
};

/**
 * Publica na fila dedicada; se o broker estiver indisponível ou a publicação falhar,
 * executa o handler localmente para preservar o comportamento sem RabbitMQ.
 */
const publishOrRun = async (base, payload, localHandler, options) => {
    if (connection.isReady()) {
        try {
            const result = await publish(base, payload, options);
            return { mode: 'queued', ...result };
        } catch (error) {
            logger.warn(`🐇 Publicação em "${base}" falhou (${error.message}) — executando localmente`);
        }
    }

    const result = await localHandler(payload);
    return { mode: 'local', result };
};

module.exports = { publish, publishOrRun };
