const logger = require('../../utils/logger');

const listeners = new Set();

/** Permite que a camada de tempo real (Socket.IO) receba as notificações criadas. */
const onNotificationCreated = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const handleNotificationEvent = async (payload) => {
    for (const listener of listeners) {
        try {
            await listener(payload);
        } catch (error) {
            logger.warn(`Falha ao propagar notificação ${payload?.notificacao?.id}: ${error.message}`);
        }
    }
};

module.exports = { handleNotificationEvent, onNotificationCreated };
