const { dispatchJob } = require('../jobs/dispatcher');
const { JOB_QUEUES } = require('../messaging/queues');
const logger = require('../utils/logger');

const tick = async (req, res, next) => {
    try {
        const [budget, cleanup] = await Promise.all([
            dispatchJob(JOB_QUEUES.BUDGET_ALERT),
            dispatchJob(JOB_QUEUES.TOKEN_CLEANUP),
        ]);

        res.status(200).json({
            status: 'ok',
            budget,
            cleanup,
        });
    } catch (error) {
        logger.error(`Falha no cron tick: ${error.message}`);
        next(error);
    }
};

/** Hobby Vercel: 1×/dia — roda todos os jobs agendados (10:00 BRT). */
const daily = async (req, res, next) => {
    try {
        const [budget, cleanup, reminders, debts] = await Promise.all([
            dispatchJob(JOB_QUEUES.BUDGET_ALERT),
            dispatchJob(JOB_QUEUES.TOKEN_CLEANUP),
            dispatchJob(JOB_QUEUES.REMINDER_ALERT),
            dispatchJob(JOB_QUEUES.DEBT_ALERT),
        ]);
        const recurringReminders = await dispatchJob(JOB_QUEUES.REMINDER_RECURRENCE);
        const debtCleanup = await dispatchJob(JOB_QUEUES.DEBT_CLEANUP);
        const unverifiedAccounts = await dispatchJob(JOB_QUEUES.UNVERIFIED_CLEANUP);
        const notificationCleanup = await dispatchJob(JOB_QUEUES.NOTIFICATION_CLEANUP);
        const chatCleanup = await dispatchJob(JOB_QUEUES.CHAT_CLEANUP);
        const expenseSplitCleanup = await dispatchJob(JOB_QUEUES.EXPENSE_SPLIT_CLEANUP);
        await dispatchJob(JOB_QUEUES.RECURRING_TRANSACTIONS);
        const gamification = await dispatchJob(JOB_QUEUES.GAMIFICATION_DAILY);
        const insightsScore = await dispatchJob(JOB_QUEUES.INSIGHTS_SCORE_DAILY);
        const insightsMonthly = await dispatchJob(JOB_QUEUES.INSIGHTS_MONTHLY);
        const insightsWeekly = await dispatchJob(JOB_QUEUES.INSIGHTS_WEEKLY);
        const chatbotCleanup = await dispatchJob(JOB_QUEUES.CHATBOT_CLEANUP);

        res.status(200).json({
            status: 'ok',
            budget,
            cleanup,
            reminders,
            debts,
            debtCleanup,
            unverifiedAccounts,
            notificationCleanup,
            chatCleanup,
            expenseSplitCleanup,
            recurringReminders,
            recurring: true,
            gamification,
            insights: { score: insightsScore, monthly: insightsMonthly, weekly: insightsWeekly },
            chatbotCleanup,
        });
    } catch (error) {
        logger.error(`Falha no cron daily: ${error.message}`);
        next(error);
    }
};

module.exports = {
    tick,
    daily,
};
