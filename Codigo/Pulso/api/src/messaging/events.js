const logger = require('../utils/logger');
const { publishOrRun } = require('./publisher');
const { registerConsumer } = require('./consumer');
const { EVENT_QUEUES } = require('./queues');

/* Handlers resolvidos sob demanda para evitar dependência circular com os services. */
const HANDLERS = Object.freeze({
    [EVENT_QUEUES.EMAIL]: () => require('./consumers/emailConsumer').handleEmailEvent,
    [EVENT_QUEUES.NOTIFICATION]: () => require('./consumers/notificationConsumer').handleNotificationEvent,
    [EVENT_QUEUES.CALENDAR_SYNC]: () => require('./consumers/calendarSyncConsumer').handleCalendarSyncEvent,
    [EVENT_QUEUES.AI_INSIGHTS]: () => require('./consumers/aiInsightsConsumer').handleAiInsightsEvent,
});

const resolveHandler = (queue) => {
    const factory = HANDLERS[queue];
    if (!factory) throw new Error(`Evento desconhecido: ${queue}`);
    return factory();
};

/** Publica o evento; sem broker, executa o handler na hora (erros propagam como antes). */
const emitEvent = (queue, payload) => {
    const handler = resolveHandler(queue);
    return publishOrRun(queue, payload, handler);
};

/** Variante para efeitos que não podem afetar a requisição: nunca rejeita. */
const emitEventSafely = (queue, payload) =>
    emitEvent(queue, payload).catch((error) => {
        logger.warn(`Falha ao processar evento "${queue}": ${error.message}`);
        return null;
    });

const registerEventConsumers = () => {
    Object.values(EVENT_QUEUES).forEach((queue) => {
        registerConsumer(queue, (payload) => resolveHandler(queue)(payload));
    });
};

module.exports = { emitEvent, emitEventSafely, registerEventConsumers, EVENT_QUEUES };
