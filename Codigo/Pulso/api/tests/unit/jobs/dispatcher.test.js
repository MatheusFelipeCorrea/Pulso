jest.mock('node-cron', () => ({ schedule: jest.fn() }));
jest.mock('../../../src/messaging', () => ({
    publishOrRun: jest.fn(),
    registerConsumer: jest.fn(),
}));
jest.mock('../../../src/jobs/registry', () => {
    const jobs = [
        { queue: 'token-cleanup', run: jest.fn(), schedule: '0 * * * *', label: 'tokens' },
        { queue: 'debt-alert', run: jest.fn(), schedule: '0 8 * * *', timezone: 'America/Sao_Paulo', label: 'dívidas' },
        { queue: 'unverified-cleanup', run: jest.fn(), schedule: null, label: 'não verificadas' },
    ];
    return {
        JOBS: jobs,
        getJob: (queue) => {
            const job = jobs.find((item) => item.queue === queue);
            if (!job) throw new Error(`Job desconhecido: ${queue}`);
            return job;
        },
    };
});

const cron = require('node-cron');
const messaging = require('../../../src/messaging');
const logger = require('../../../src/utils/logger');
const { JOBS } = require('../../../src/jobs/registry');
const { dispatchJob, registerJobConsumers, startJobSchedulers } = require('../../../src/jobs/dispatcher');

describe('jobs/dispatcher', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('dispatchJob', () => {
        it('sem broker executa o job localmente e devolve o resultado', async () => {
            JOBS[0].run.mockResolvedValue({ removidos: 3 });
            messaging.publishOrRun.mockImplementation(async (queue, payload, local) => ({
                mode: 'local',
                result: await local(payload),
            }));

            await expect(dispatchJob('token-cleanup')).resolves.toEqual({ removidos: 3 });
            expect(JOBS[0].run).toHaveBeenCalledTimes(1);
            expect(messaging.publishOrRun.mock.calls[0][0]).toBe('token-cleanup');
        });

        it('com broker apenas publica e informa o messageId', async () => {
            messaging.publishOrRun.mockResolvedValue({ mode: 'queued', queue: 'dev.debt-alert', messageId: 'm-9' });

            await expect(dispatchJob('debt-alert')).resolves.toEqual({ queued: true, messageId: 'm-9' });
            expect(JOBS[1].run).not.toHaveBeenCalled();
        });

        it('rejeita fila desconhecida', async () => {
            await expect(dispatchJob('inexistente')).rejects.toThrow('Job desconhecido');
        });
    });

    it('registra um consumidor por job que executa a função original', async () => {
        registerJobConsumers();

        expect(messaging.registerConsumer).toHaveBeenCalledTimes(JOBS.length);
        const [queue, handler] = messaging.registerConsumer.mock.calls[1];
        expect(queue).toBe('debt-alert');
        await handler({});
        expect(JOBS[1].run).toHaveBeenCalledTimes(1);
    });

    describe('startJobSchedulers', () => {
        it('agenda apenas jobs com cron, respeitando o fuso', () => {
            startJobSchedulers();

            expect(cron.schedule).toHaveBeenCalledTimes(2);
            expect(cron.schedule).toHaveBeenCalledWith('0 * * * *', expect.any(Function), undefined);
            expect(cron.schedule).toHaveBeenCalledWith('0 8 * * *', expect.any(Function), {
                timezone: 'America/Sao_Paulo',
            });
        });

        it('registra a falha no log sem derrubar o agendador', async () => {
            messaging.publishOrRun.mockRejectedValue(new Error('boom'));
            startJobSchedulers();

            const tickFn = cron.schedule.mock.calls[0][1];
            await expect(tickFn()).resolves.toBeUndefined();
            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('boom'));
        });
    });
});
