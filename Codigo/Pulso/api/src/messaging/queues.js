const env = require('../config/env');

const EXCHANGE = 'pulso.jobs';

const JOB_QUEUES = Object.freeze({
    BUDGET_ALERT: 'budget-alert',
    DEBT_ALERT: 'debt-alert',
    DEBT_CLEANUP: 'debt-cleanup',
    EXPENSE_SPLIT_CLEANUP: 'expense-split-cleanup',
    RECURRING_TRANSACTIONS: 'recurring-transactions',
    REMINDER_ALERT: 'reminder-alert',
    REMINDER_RECURRENCE: 'reminder-recurrence',
    TOKEN_CLEANUP: 'token-cleanup',
    UNVERIFIED_CLEANUP: 'unverified-cleanup',
    NOTIFICATION_CLEANUP: 'notification-cleanup',
    CHAT_CLEANUP: 'chat-cleanup',
    GAMIFICATION_DAILY: 'gamification-daily',
    INSIGHTS_MONTHLY: 'insights-monthly',
    INSIGHTS_SCORE_DAILY: 'insights-score-daily',
    INSIGHTS_WEEKLY: 'insights-weekly',
    CHATBOT_CLEANUP: 'chatbot-cleanup',
});

const EVENT_QUEUES = Object.freeze({
    NOTIFICATION: 'event.notification',
    EMAIL: 'event.email',
    CALENDAR_SYNC: 'event.calendar-sync',
    AI_INSIGHTS: 'event.ai-insights',
});

const DLQ = 'dlq';

const ALL_QUEUES = Object.freeze([...Object.values(JOB_QUEUES), ...Object.values(EVENT_QUEUES)]);

const queueName = (base, prefix = env.AMQP_QUEUE_PREFIX) => `${prefix}.${base}`;

// TTL por fila (PULSO-TASK-225 / BUG-24). Aplicado por mensagem (`expiration`) na publicação, porque
// mudar `x-message-ttl` nos argumentos de filas já declaradas no CloudAMQP faria o assertQueue falhar
// (PRECONDITION_FAILED). Mensagem expirada cai na DLQ (a fila já tem dead-letter configurado).
const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;
const QUEUE_TTL_MS = Object.freeze({
    ...Object.fromEntries(Object.values(JOB_QUEUES).map((base) => [base, ONE_HOUR_MS])),
    ...Object.fromEntries(Object.values(EVENT_QUEUES).map((base) => [base, ONE_DAY_MS])),
});
const ttlFor = (base) => QUEUE_TTL_MS[base] ?? ONE_DAY_MS;

module.exports = { EXCHANGE, JOB_QUEUES, EVENT_QUEUES, DLQ, ALL_QUEUES, QUEUE_TTL_MS, queueName, ttlFor };
