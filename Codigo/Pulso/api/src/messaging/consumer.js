const logger = require('../utils/logger');
const connection = require('./amqpConnection');
const { EXCHANGE, queueName } = require('./queues');
const { createIdempotencyStore } = require('./idempotency');

const DEFAULT_MAX_RETRIES = 3;
const RETRY_HEADER = 'x-retries';

const processed = createIdempotencyStore();

const parsePayload = (message) => {
    try {
        return JSON.parse(message.content.toString() || '{}');
    } catch {
        return null;
    }
};

/**
 * Cria o callback de consumo: confirma após sucesso, republica com contador de tentativas
 * em caso de erro e, ao exceder o limite, rejeita sem requeue para cair na DLQ.
 */
const createMessageHandler = (channel, base, handler, { maxRetries = DEFAULT_MAX_RETRIES, store = processed } = {}) =>
    async (message) => {
        if (!message) return;

        const { messageId, headers = {} } = message.properties;
        const retries = Number(headers[RETRY_HEADER] || 0);

        if (store.has(messageId)) {
            channel.ack(message);
            return;
        }

        const payload = parsePayload(message);
        if (payload === null) {
            logger.error(`🐇 Mensagem inválida em "${base}" enviada para a DLQ`);
            channel.nack(message, false, false);
            return;
        }

        try {
            await handler(payload, { messageId, retries });
            store.mark(messageId);
            channel.ack(message);
        } catch (error) {
            if (retries < maxRetries) {
                logger.warn(`🐇 Falha em "${base}" (tentativa ${retries + 1}/${maxRetries}): ${error.message}`);
                channel.publish(EXCHANGE, queueName(base), message.content, {
                    ...message.properties,
                    headers: { ...headers, [RETRY_HEADER]: retries + 1 },
                });
                channel.ack(message);
            } else {
                logger.error(`🐇 "${base}" excedeu ${maxRetries} tentativas — enviada para a DLQ: ${error.message}`);
                channel.nack(message, false, false);
            }
        }
    };

const registerConsumer = (base, handler, options) => {
    connection.onReady(async (channel) => {
        await channel.consume(queueName(base), createMessageHandler(channel, base, handler, options));
        logger.info(`🐇 Consumidor ativo em "${queueName(base)}"`);
    });
};

module.exports = { registerConsumer, createMessageHandler, RETRY_HEADER };
