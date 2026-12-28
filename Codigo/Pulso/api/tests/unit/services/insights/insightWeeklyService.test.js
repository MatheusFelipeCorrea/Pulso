jest.mock('../../../../src/config/database', () => ({
    transacao: { findMany: jest.fn() },
    notificacao: { findFirst: jest.fn() },
    insightAcao: { create: jest.fn(), updateMany: jest.fn(), deleteMany: jest.fn() },
}));
jest.mock('../../../../src/services/budgetService', () => ({ obterStatusOrcamento: jest.fn() }));
jest.mock('../../../../src/services/notificationService', () => ({ criarNotificacao: jest.fn() }));

const prisma = require('../../../../src/config/database');
const budgetService = require('../../../../src/services/budgetService');
const notificationService = require('../../../../src/services/notificationService');
const {
    montarResumoSemanal,
    enviarResumoSemanal,
    segundaDaSemana,
    somarDias,
    diaDaSemana,
} = require('../../../../src/services/insights/insightWeeklyService');

const despesa = (valor, categoria) => ({ tipo: 'DESPESA', valor, categoria: { nome: categoria } });

// 2026-12-21 é segunda-feira
const HOJE = '2026-12-21';

describe('insightWeeklyService', () => {
    beforeEach(() => {
        prisma.transacao.findMany
            .mockResolvedValueOnce([despesa(200, 'Alimentação'), despesa(50, 'Lazer'), { tipo: 'RECEITA', valor: 1000, categoria: null }])
            .mockResolvedValueOnce([despesa(125, 'Alimentação')]);
        budgetService.obterStatusOrcamento.mockResolvedValue({ categorias: [] });
        prisma.notificacao.findFirst.mockResolvedValue(null);
        notificationService.criarNotificacao.mockResolvedValue({ id: 'n1' });
        const reservas = new Map();
        prisma.insightAcao.create.mockImplementation(async ({ data }) => {
            if (reservas.has(data.chave)) throw Object.assign(new Error('dup'), { code: 'P2002' });
            reservas.set(data.chave, data.status);
        });
        prisma.insightAcao.updateMany.mockImplementation(async ({ where, data }) => {
            if (where.criadoEm || !reservas.has(where.chave)) return { count: 0 };
            reservas.set(where.chave, data.status);
            return { count: 1 };
        });
        prisma.insightAcao.deleteMany.mockImplementation(async ({ where }) => ({ count: reservas.delete(where.chave) ? 1 : 0 }));
    });

    it('dois disparos simultâneos geram uma única notificação (DEV-1-22)', async () => {
        prisma.transacao.findMany.mockReset();
        prisma.transacao.findMany.mockResolvedValue([despesa(100, 'Lazer')]);
        const resultados = await Promise.all([
            enviarResumoSemanal('u1', { hoje: HOJE }),
            enviarResumoSemanal('u1', { hoje: HOJE }),
        ]);

        expect(notificationService.criarNotificacao).toHaveBeenCalledTimes(1);
        expect(resultados.filter(Boolean)).toHaveLength(1);
    });

    it('falha ao notificar libera a reserva para nova tentativa', async () => {
        prisma.transacao.findMany.mockReset();
        prisma.transacao.findMany.mockResolvedValue([despesa(100, 'Lazer')]);
        notificationService.criarNotificacao.mockRejectedValueOnce(new Error('fora'));
        await expect(enviarResumoSemanal('u1', { hoje: HOJE })).rejects.toThrow('fora');
        await expect(enviarResumoSemanal('u1', { hoje: HOJE })).resolves.toEqual({ id: 'n1' });
    });

    it('calcula datas da semana', () => {
        expect(diaDaSemana('2026-12-21')).toBe(1);
        expect(segundaDaSemana('2026-12-24')).toBe('2026-12-21');
        expect(segundaDaSemana('2026-12-27')).toBe('2026-12-21');
        expect(segundaDaSemana('2026-12-21')).toBe('2026-12-21');
        expect(somarDias('2026-12-30', 3)).toBe('2027-01-02');
    });

    describe('montarResumoSemanal', () => {
        it('resume gasto, variação e a categoria que mais pesou', async () => {
            const resumo = await montarResumoSemanal('usuario-1', { hoje: HOJE });

            expect(resumo).toMatchObject({ gasto: 250, gastoAnterior: 125, inicio: '2026-12-14', fim: '2026-12-20' });
            expect(resumo.texto).toMatch(/gastou R\$\s*250,00, 100% a mais que na anterior/);
            expect(resumo.texto).toMatch(/Mais pesou: Alimentação \(R\$\s*200,00\)/);
        });

        it('consulta só o usuário informado', async () => {
            await montarResumoSemanal('usuario-1', { hoje: HOJE });

            prisma.transacao.findMany.mock.calls.forEach(([args]) => expect(JSON.stringify(args.where)).toContain('usuario-1'));
        });

        it('acrescenta alerta de orçamento acima de 80%', async () => {
            budgetService.obterStatusOrcamento.mockResolvedValue({ categorias: [{ categoriaNome: 'Lazer', percentualUsado: 91.4 }] });
            const resumo = await montarResumoSemanal('usuario-1', { hoje: HOJE });

            expect(resumo.texto).toMatch(/orçamento de Lazer está em 91%/);
        });

        it('falha no orçamento não impede o resumo', async () => {
            budgetService.obterStatusOrcamento.mockRejectedValue(new Error('falha'));

            expect((await montarResumoSemanal('usuario-1', { hoje: HOJE })).texto).toMatch(/gastou/);
        });

        it('textos de variação: igual, a menos e sem semana anterior', async () => {
            prisma.transacao.findMany.mockReset();
            prisma.transacao.findMany.mockResolvedValueOnce([despesa(100, 'A')]).mockResolvedValueOnce([despesa(100, 'A')]);
            expect((await montarResumoSemanal('usuario-1', { hoje: HOJE })).texto).toMatch(/igual à semana anterior/);

            prisma.transacao.findMany.mockResolvedValueOnce([despesa(50, 'A')]).mockResolvedValueOnce([despesa(100, 'A')]);
            expect((await montarResumoSemanal('usuario-1', { hoje: HOJE })).texto).toMatch(/50% a menos/);

            prisma.transacao.findMany.mockResolvedValueOnce([despesa(50, 'A')]).mockResolvedValueOnce([]);
            expect((await montarResumoSemanal('usuario-1', { hoje: HOJE })).texto).toMatch(/gastou R\$\s*50,00\. /);
        });

        it('sem movimento na semana não há resumo', async () => {
            prisma.transacao.findMany.mockReset();
            prisma.transacao.findMany.mockResolvedValue([]);

            expect(await montarResumoSemanal('usuario-1', { hoje: HOJE })).toBeNull();
        });
    });

    describe('enviarResumoSemanal', () => {
        it('cria a notificação INSIGHT_IA com chave da semana', async () => {
            await enviarResumoSemanal('usuario-1', { hoje: HOJE });

            expect(notificationService.criarNotificacao).toHaveBeenCalledWith(
                'usuario-1',
                expect.objectContaining({
                    tipo: 'INSIGHT_IA',
                    linkAcao: '/weekly-review',
                    metadados: expect.objectContaining({ chave: 'semanal:2026-12-21', periodo: 'semanal', geradoPor: 'regras' }),
                })
            );
        });

        it('não repete na mesma semana', async () => {
            prisma.notificacao.findFirst.mockResolvedValue({ id: 'ja-enviada' });

            expect(await enviarResumoSemanal('usuario-1', { hoje: HOJE })).toBeNull();
            expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
        });

        it('não notifica quem não teve movimento', async () => {
            prisma.transacao.findMany.mockReset();
            prisma.transacao.findMany.mockResolvedValue([]);

            expect(await enviarResumoSemanal('usuario-1', { hoje: HOJE })).toBeNull();
            expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
        });
    });
});
