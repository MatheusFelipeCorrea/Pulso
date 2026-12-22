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

module.exports = { EXCHANGE, JOB_QUEUES, EVENT_QUEUES, DLQ, ALL_QUEUES, queueName };
