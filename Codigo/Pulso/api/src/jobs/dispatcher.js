const cron = require('node-cron');
const logger = require('../utils/logger');
const messaging = require('../messaging');
const { JOBS, getJob } = require('./registry');

/**
 * Publica o job na fila dedicada; sem broker, executa localmente.
 * Retorna o resultado do job (modo local) ou `{ queued: true, messageId }`.
 */
const dispatchJob = async (queue) => {
    const job = getJob(queue);
    const outcome = await messaging.publishOrRun(queue, { triggeredAt: new Date().toISOString() }, () =>
        job.run()
    );
    return outcome.mode === 'local' ? outcome.result : { queued: true, messageId: outcome.messageId };
};

const registerJobConsumers = () => {
    JOBS.forEach((job) => {
        messaging.registerConsumer(job.queue, () => job.run());
    });
};

const startJobSchedulers = () => {
    JOBS.filter((job) => job.schedule).forEach((job) => {
        const options = job.timezone ? { timezone: job.timezone } : undefined;
        cron.schedule(
            job.schedule,
            async () => {
                try {
                    await dispatchJob(job.queue);
                } catch (error) {
                    logger.error(`Falha no job "${job.queue}": ${error.message}`);
                }
            },
            options
        );
        logger.info(`Agendador ativo: ${job.label}`);
    });
};

module.exports = { dispatchJob, registerJobConsumers, startJobSchedulers };
