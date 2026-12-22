const logger = require('../utils/logger');
const prisma = require('../config/database');
const connection = require('./amqpConnection');
const { EXCHANGE, queueName } = require('./queues');
const { createPersistentIdempotencyStore } = require('./idempotency');

const DEFAULT_MAX_RETRIES = 3;
const RETRY_HEADER = 'x-retries';
// Atraso crescente entre tentativas (PULSO-TASK-225 / BUG-24): 2s, 10s e 30s.
const DEFAULT_RETRY_DELAYS_MS = Object.freeze([2000, 10_000, 30_000]);

// Idempotência persistente em `mensagens_processadas` (cache em memória + banco; degrada para memória se o banco falhar).
const processed = createPersistentIdempotencyStore({
    getModel: () => prisma.mensagemProcessada,
    logger,
});

const parsePayload = (message) => {
    try {
        return JSON.parse(message.content.toString() || '{}');
    } catch {
        return null;
    }
};

const retryDelayFor = (delays, retries) => {
    if (!Array.isArray(delays) || delays.length === 0) return 0;
    const value = delays[Math.min(retries, delays.length - 1)];
    return Number.isFinite(value) && value > 0 ? value : 0;
};

/**
 * Cria o callback de consumo: confirma após sucesso, republica com contador de tentativas e atraso
 * crescente em caso de erro e, ao exceder o limite, rejeita sem requeue para cair na DLQ.
 * Durante o atraso a mensagem permanece sem ack: se o processo cair, o broker a reentrega (nada se perde).
 */
const createMessageHandler = (
    channel,
    base,
    handler,
    { maxRetries = DEFAULT_MAX_RETRIES, store = processed, retryDelays = DEFAULT_RETRY_DELAYS_MS } = {}
) =>
    async (message) => {
        if (!message) return;

        const { messageId, headers = {} } = message.properties;
        const retries = Number(headers[RETRY_HEADER] || 0);

        if (await store.has(messageId)) {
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
            await store.mark(messageId, base);
            channel.ack(message);
        } catch (error) {
            if (retries < maxRetries) {
                const delay = retryDelayFor(retryDelays, retries);
                logger.warn(
                    `🐇 Falha em "${base}" (tentativa ${retries + 1}/${maxRetries}, nova tentativa em ${delay}ms): ${error.message}`
                );
                const republish = () => {
                    try {
                        channel.publish(EXCHANGE, queueName(base), message.content, {
                            ...message.properties,
                            headers: { ...headers, [RETRY_HEADER]: retries + 1 },
                        });
                        channel.ack(message);
                    } catch (publishError) {
                        logger.error(`🐇 Falha ao republicar em "${base}": ${publishError.message}`);
                        try {
                            channel.nack(message, false, true);
                        } catch {
                            // canal já fechado: o broker reentrega a mensagem não confirmada
                        }
                    }
                };

                if (delay > 0) setTimeout(republish, delay);
                else republish();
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

module.exports = { registerConsumer, createMessageHandler, RETRY_HEADER, DEFAULT_RETRY_DELAYS_MS };
