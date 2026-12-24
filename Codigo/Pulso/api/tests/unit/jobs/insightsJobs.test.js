jest.mock('../../../src/config/database', () => ({
    usuario: { findMany: jest.fn() },
    conversaChat: { deleteMany: jest.fn() },
    mensagemChat: { deleteMany: jest.fn() },
}));
jest.mock('../../../src/messaging/events', () => ({
    emitEvent: jest.fn(),
    EVENT_QUEUES: { AI_INSIGHTS: 'event.ai-insights' },
}));
jest.mock('../../../src/services/insights/insightScoreService', () => ({ registrarScoreDoDia: jest.fn() }));

const prisma = require('../../../src/config/database');
const { emitEvent } = require('../../../src/messaging/events');
const { registrarScoreDoDia } = require('../../../src/services/insights/insightScoreService');
const {
    runInsightsMonthlyJob,
    runInsightsScoreDailyJob,
    runInsightsWeeklyJob,
} = require('../../../src/jobs/insightsJobs');
const { runChatbotCleanupJob } = require('../../../src/jobs/chatbotCleanupJob');

describe('jobs de insights', () => {
    beforeEach(() => {
        prisma.usuario.findMany.mockResolvedValue([{ id: 'u1' }, { id: 'u2' }]);
        emitEvent.mockResolvedValue(undefined);
        registrarScoreDoDia.mockResolvedValue({});
    });

    describe('mensal', () => {
        it('no dia 1 dispara um evento por usuário com movimento no mês que fechou', async () => {
            const resumo = await runInsightsMonthlyJob({ hoje: '2026-12-01' });

            expect(resumo).toMatchObject({ mes: '2026-11', usuarios: 2, falhas: 0 });
            expect(emitEvent).toHaveBeenCalledWith('event.ai-insights', { usuarioId: 'u1', tipo: 'MENSAL', mes: '2026-11' });
            expect(emitEvent).toHaveBeenCalledWith('event.ai-insights', { usuarioId: 'u2', tipo: 'MENSAL', mes: '2026-11' });
        });

        it('virada de ano usa dezembro do ano anterior', async () => {
            expect((await runInsightsMonthlyJob({ hoje: '2027-01-01' })).mes).toBe('2026-12');
        });

        it('fora do dia 1 não faz nada, a menos que seja forçado', async () => {
            expect(await runInsightsMonthlyJob({ hoje: '2026-12-15' })).toMatchObject({ ignorado: true });
            expect(emitEvent).not.toHaveBeenCalled();

            await runInsightsMonthlyJob({ hoje: '2026-12-15', forcar: true });
            expect(emitEvent).toHaveBeenCalledTimes(2);
        });

        it('falha em um usuário não interrompe os outros', async () => {
            emitEvent.mockRejectedValueOnce(new Error('fila fora'));
            const resumo = await runInsightsMonthlyJob({ hoje: '2026-12-01' });

            expect(resumo).toMatchObject({ usuarios: 2, falhas: 1 });
            expect(emitEvent).toHaveBeenCalledTimes(2);
        });
    });

    describe('score diário', () => {
        it('registra o score de cada usuário ativo', async () => {
            const resumo = await runInsightsScoreDailyJob({ hoje: '2026-12-15' });

            expect(resumo).toEqual({ usuarios: 2, falhas: 0 });
            expect(registrarScoreDoDia).toHaveBeenCalledWith('u1', { hoje: '2026-12-15' });
            expect(registrarScoreDoDia).toHaveBeenCalledWith('u2', { hoje: '2026-12-15' });
        });

        it('conta falhas sem parar o lote', async () => {
            registrarScoreDoDia.mockRejectedValueOnce(new Error('x'));

            expect(await runInsightsScoreDailyJob({ hoje: '2026-12-15' })).toEqual({ usuarios: 2, falhas: 1 });
        });

        it('percorre vários lotes com cursor', async () => {
            const lote = Array.from({ length: 200 }, (_, i) => ({ id: `a${String(i).padStart(3, '0')}` }));
            prisma.usuario.findMany.mockResolvedValueOnce(lote).mockResolvedValueOnce([{ id: 'zzz' }]);
            const resumo = await runInsightsScoreDailyJob({ hoje: '2026-12-15' });

            expect(resumo.usuarios).toBe(201);
            expect(prisma.usuario.findMany.mock.calls[1][0]).toMatchObject({ cursor: { id: 'a199' }, skip: 1 });
        });
    });

    describe('semanal', () => {
        it('na segunda-feira dispara o resumo para quem teve movimento', async () => {
            const resumo = await runInsightsWeeklyJob({ hoje: '2026-12-21' });

            expect(resumo).toMatchObject({ usuarios: 2 });
            expect(emitEvent).toHaveBeenCalledWith('event.ai-insights', { usuarioId: 'u1', tipo: 'SEMANAL', hoje: '2026-12-21' });
        });

        it('em outros dias não faz nada, a menos que seja forçado', async () => {
            expect(await runInsightsWeeklyJob({ hoje: '2026-12-22' })).toMatchObject({ ignorado: true });
            expect(emitEvent).not.toHaveBeenCalled();

            await runInsightsWeeklyJob({ hoje: '2026-12-22', forcar: true });
            expect(emitEvent).toHaveBeenCalledTimes(2);
        });
    });

    describe('limpeza das conversas do assistente', () => {
        it('apaga conversas sem atividade há mais de 30 dias e mensagens soltas antigas', async () => {
            prisma.conversaChat.deleteMany.mockResolvedValue({ count: 3 });
            prisma.mensagemChat.deleteMany.mockResolvedValue({ count: 5 });
            const agora = new Date('2026-12-24T12:00:00.000Z');
            const resumo = await runChatbotCleanupJob({ agora });
            const limite = new Date('2026-11-24T12:00:00.000Z');

            expect(resumo).toEqual({ conversas: 3, orfas: 5 });
            expect(prisma.conversaChat.deleteMany).toHaveBeenCalledWith({ where: { atualizadoEm: { lt: limite } } });
            expect(prisma.mensagemChat.deleteMany).toHaveBeenCalledWith({ where: { conversaId: null, criadoEm: { lt: limite } } });
        });
    });
});
