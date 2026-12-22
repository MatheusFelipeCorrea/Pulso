const cron = require('node-cron');
const { JOBS, getJob } = require('../../../src/jobs/registry');
const { JOB_QUEUES } = require('../../../src/messaging/queues');

describe('jobs/registry', () => {
    it('possui exatamente um job por fila de job', () => {
        const queues = JOBS.map((job) => job.queue).sort();
        expect(queues).toEqual(Object.values(JOB_QUEUES).sort());
    });

    it('todos os jobs têm função de execução e cron válido quando agendados', () => {
        JOBS.forEach((job) => {
            expect(typeof job.run).toBe('function');
            if (job.schedule) expect(cron.validate(job.schedule)).toBe(true);
        });
    });

    it('mantém os horários atuais dos agendadores', () => {
        expect(getJob(JOB_QUEUES.BUDGET_ALERT).schedule).toBe('*/20 * * * *');
        expect(getJob(JOB_QUEUES.REMINDER_ALERT)).toMatchObject({
            schedule: '0 10 * * *',
            timezone: 'America/Sao_Paulo',
        });
        expect(getJob(JOB_QUEUES.UNVERIFIED_CLEANUP).schedule).toBeNull();
    });
});
