const amqp = require('amqplib');
const env = require('../config/env');
const logger = require('../utils/logger');
const { assertTopology } = require('./topology');

const MAX_BACKOFF_MS = 60_000;
const DEFAULT_PREFETCH = 5;

const state = {
    status: env.AMQP_URL ? 'down' : 'disabled',
    connection: null,
    publishChannel: null,
    consumeChannel: null,
    attempts: 0,
    reconnectTimer: null,
    closing: false,
    onReadyHandlers: [],
};

const isReady = () => state.status === 'up';
const getStatus = () => state.status;
const getPublishChannel = () => state.publishChannel;
const getConsumeChannel = () => state.consumeChannel;

const onReady = (handler) => {
    state.onReadyHandlers.push(handler);
    if (isReady()) handler(state.consumeChannel);
};

const resetChannels = () => {
    state.connection = null;
    state.publishChannel = null;
    state.consumeChannel = null;
};

const scheduleReconnect = () => {
    if (state.closing || state.reconnectTimer) return;
    const delay = Math.min(1000 * 2 ** state.attempts, MAX_BACKOFF_MS);
    state.attempts += 1;
    logger.warn(`🐇 RabbitMQ indisponível — nova tentativa em ${Math.round(delay / 1000)}s`);
    state.reconnectTimer = setTimeout(() => {
        state.reconnectTimer = null;
        connect().catch(() => {});
    }, delay);
    state.reconnectTimer.unref?.();
};

const handleDisconnect = (reason) => {
    if (state.closing) return;
    if (state.status === 'up') {
        logger.warn(`🐇 Conexão RabbitMQ perdida: ${reason}`);
    }
    state.status = 'down';
    resetChannels();
    scheduleReconnect();
};

const connect = async () => {
    if (!env.AMQP_URL) {
        state.status = 'disabled';
        return false;
    }
    if (isReady()) return true;

    state.status = 'connecting';
    try {
        const connection = await amqp.connect(env.AMQP_URL, {
            heartbeat: 30,
            clientProperties: { connection_name: `pulso-api-${env.AMQP_QUEUE_PREFIX}` },
        });
        connection.on('error', (error) => handleDisconnect(error.message));
        connection.on('close', () => handleDisconnect('conexão fechada'));

        const publishChannel = await connection.createConfirmChannel();
        const consumeChannel = await connection.createChannel();
        await consumeChannel.prefetch(DEFAULT_PREFETCH);
        await assertTopology(publishChannel);

        state.connection = connection;
        state.publishChannel = publishChannel;
        state.consumeChannel = consumeChannel;
        state.status = 'up';
        state.attempts = 0;
        logger.info(`🐇 RabbitMQ conectado (prefixo "${env.AMQP_QUEUE_PREFIX}")`);

        for (const handler of state.onReadyHandlers) {
            try {
                await handler(consumeChannel);
            } catch (error) {
                logger.error(`🐇 Falha ao registrar consumidor: ${error.message}`);
            }
        }
        return true;
    } catch (error) {
        state.status = 'down';
        resetChannels();
        logger.warn(`🐇 Falha ao conectar no RabbitMQ: ${error.message}`);
        scheduleReconnect();
        return false;
    }
};

const close = async () => {
    state.closing = true;
    if (state.reconnectTimer) {
        clearTimeout(state.reconnectTimer);
        state.reconnectTimer = null;
    }
    const { connection } = state;
    resetChannels();
    state.status = env.AMQP_URL ? 'down' : 'disabled';
    if (connection) {
        await connection.close().catch(() => {});
    }
};

module.exports = {
    connect,
    close,
    isReady,
    getStatus,
    getPublishChannel,
    getConsumeChannel,
    onReady,
};
