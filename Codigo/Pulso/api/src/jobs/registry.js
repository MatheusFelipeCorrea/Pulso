const { JOB_QUEUES } = require('../messaging/queues');
const { runTokenCleanup } = require('./tokenCleanupJob');
const { runRecurringTransactions } = require('./recurringTransactions');
const { runBudgetAlertJob } = require('./budgetAlertJob');
const { runReminderAlertJob } = require('./reminderAlertJob');
const { runReminderRecurrenceJob } = require('./reminderRecurrenceJob');
const { runDebtAlertJob } = require('./debtAlertJob');
const { runDebtCleanupJob } = require('./debtCleanupJob');
const { runNotificationCleanup } = require('./notificationCleanupJob');
const { runChatCleanupJob } = require('./chatCleanupJob');
const { runExpenseSplitCleanupJob } = require('./expenseSplitCleanupJob');
const { runUnverifiedAccountCleanup } = require('./unverifiedAccountCleanupJob');
const { runGamificationDailyJob } = require('./gamificationDailyJob');
const { runInsightsMonthlyJob, runInsightsScoreDailyJob, runInsightsWeeklyJob } = require('./insightsJobs');
const { runChatbotCleanupJob } = require('./chatbotCleanupJob');

const BRT = 'America/Sao_Paulo';

/**
 * Catálogo dos jobs: cada um tem fila própria e, quando `schedule` existe, é disparado pelo node-cron.
 * `unverified-cleanup` só roda via /api/cron/daily (sem agendamento local).
 */
const JOBS = Object.freeze([
    {
        queue: JOB_QUEUES.TOKEN_CLEANUP,
        run: runTokenCleanup,
        schedule: '0 * * * *',
        label: '🧹 limpeza de tokens (hourly)',
    },
    {
        queue: JOB_QUEUES.RECURRING_TRANSACTIONS,
        run: runRecurringTransactions,
        schedule: '5 0 * * *',
        timezone: BRT,
        label: '🔄 transações recorrentes (diário 00:05 BRT)',
    },
    {
        queue: JOB_QUEUES.BUDGET_ALERT,
        run: runBudgetAlertJob,
        schedule: '*/20 * * * *',
        label: '📊 alertas de orçamento (a cada 20 min)',
    },
    {
        queue: JOB_QUEUES.REMINDER_ALERT,
        run: runReminderAlertJob,
        schedule: '0 10 * * *',
        timezone: BRT,
        label: '🔔 lembretes (diário 10:00 BRT)',
    },
    {
        queue: JOB_QUEUES.REMINDER_RECURRENCE,
        run: runReminderRecurrenceJob,
        schedule: '5 0 * * *',
        timezone: BRT,
        label: '🔁 recorrência de lembretes (diário 00:05 BRT)',
    },
    {
        queue: JOB_QUEUES.DEBT_CLEANUP,
        run: runDebtCleanupJob,
        schedule: '0 2 * * *',
        timezone: BRT,
        label: '🧹 limpeza de dívidas (diário 02:00 BRT)',
    },
    {
        queue: JOB_QUEUES.DEBT_ALERT,
        run: runDebtAlertJob,
        schedule: '0 8 * * *',
        timezone: BRT,
        label: '🔔 alertas de dívidas (diário 08:00 BRT)',
    },
    {
        queue: JOB_QUEUES.NOTIFICATION_CLEANUP,
        run: runNotificationCleanup,
        schedule: '30 3 * * *',
        timezone: BRT,
        label: '🔔 limpeza de notificações (diário 03:30 BRT)',
    },
    {
        queue: JOB_QUEUES.CHAT_CLEANUP,
        run: runChatCleanupJob,
        schedule: '0 4 * * *',
        timezone: BRT,
        label: '🧹 limpeza de chat de grupo (diário 04:00 BRT)',
    },
    {
        queue: JOB_QUEUES.EXPENSE_SPLIT_CLEANUP,
        run: runExpenseSplitCleanupJob,
        schedule: '30 2 * * *',
        timezone: BRT,
        label: '🧹 limpeza de divisões de despesas (diário 02:30 BRT)',
    },
    {
        queue: JOB_QUEUES.GAMIFICATION_DAILY,
        run: runGamificationDailyJob,
        schedule: '15 0 * * *',
        timezone: BRT,
        label: '🏆 gamificação: conquistas e desafios (diário 00:15 BRT)',
    },
    {
        queue: JOB_QUEUES.INSIGHTS_MONTHLY,
        run: runInsightsMonthlyJob,
        schedule: '0 6 1 * *',
        timezone: BRT,
        label: '🤖 insights do mês fechado (dia 1, 06:00 BRT)',
    },
    {
        queue: JOB_QUEUES.INSIGHTS_SCORE_DAILY,
        run: runInsightsScoreDailyJob,
        schedule: '30 0 * * *',
        timezone: BRT,
        label: '📈 score de saúde financeira (diário 00:30 BRT)',
    },
    {
        queue: JOB_QUEUES.INSIGHTS_WEEKLY,
        run: runInsightsWeeklyJob,
        schedule: '0 8 * * 1',
        timezone: BRT,
        label: '🗓️ resumo semanal (segunda 08:00 BRT)',
    },
    {
        queue: JOB_QUEUES.CHATBOT_CLEANUP,
        run: runChatbotCleanupJob,
        schedule: '15 4 * * *',
        timezone: BRT,
        label: '🧹 limpeza de conversas do assistente (diário 04:15 BRT)',
    },
    {
        queue: JOB_QUEUES.UNVERIFIED_CLEANUP,
        run: runUnverifiedAccountCleanup,
        schedule: null,
        label: '🧹 limpeza de contas não verificadas',
    },
]);

const getJob = (queue) => {
    const job = JOBS.find((item) => item.queue === queue);
    if (!job) throw new Error(`Job desconhecido: ${queue}`);
    return job;
};

module.exports = { JOBS, getJob };
