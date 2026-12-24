jest.mock('../../../../src/config/database', () => ({
    sequencia: { upsert: jest.fn(), updateMany: jest.fn() },
    diaAtivo: { createMany: jest.fn(), findMany: jest.fn() },
}));
jest.mock('../../../../src/services/gamification/moduloService', () => ({ gamificacaoAtiva: jest.fn() }));

const prisma = require('../../../../src/config/database');
const moduloService = require('../../../../src/services/gamification/moduloService');
const {
    registrarDiaAtivo,
    streakAtual,
    listarDiasAtivos,
} = require('../../../../src/services/gamification/streakService');

const dia = (d) => new Date(`${d}T00:00:00.000Z`);
const sequencia = (overrides = {}) => ({
    usuarioId: 'u1',
    sequenciaAtual: 4,
    maiorSequencia: 10,
    ultimoDiaAtivo: dia('2026-12-23'),
    ...overrides,
});

describe('streakService (PULSO-TASK-255)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // 22h de Brasília de 24/12 = 01h UTC de 25/12: ainda é dia 24 para o usuário.
        jest.useFakeTimers({ now: new Date('2026-12-25T01:00:00.000Z'), doNotFake: ['nextTick', 'setImmediate'] });
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
        prisma.sequencia.updateMany.mockResolvedValue({ count: 1 });
    });

    afterEach(() => jest.useRealTimers());

    describe('registrarDiaAtivo', () => {
        it('transação às 22h de Brasília conta para o dia certo e soma 1 ao streak de ontem', async () => {
            prisma.sequencia.upsert.mockResolvedValue(sequencia());

            await expect(registrarDiaAtivo('u1', 'TRANSACAO')).resolves.toEqual({ antes: 4, depois: 5 });
            expect(prisma.sequencia.updateMany).toHaveBeenCalledWith({
                where: {
                    usuarioId: 'u1',
                    OR: [{ ultimoDiaAtivo: null }, { ultimoDiaAtivo: { not: dia('2026-12-24') } }],
                },
                data: {
                    sequenciaAtual: 5,
                    maiorSequencia: 10,
                    ultimoDiaAtivo: dia('2026-12-24'),
                    ultimaAtividade: expect.any(Date),
                },
            });
        });

        it('grava o dia ativo (São Paulo) sem duplicar, base de "dias ativos" e "mês sem furos"', async () => {
            prisma.sequencia.upsert.mockResolvedValue(sequencia());

            await registrarDiaAtivo('u1', 'TRANSACAO');

            expect(prisma.diaAtivo.createMany).toHaveBeenCalledWith({
                data: [{ usuarioId: 'u1', dia: dia('2026-12-24') }],
                skipDuplicates: true,
            });
        });

        it('quiz concluído também mantém o streak', async () => {
            prisma.sequencia.upsert.mockResolvedValue(sequencia());
            await expect(registrarDiaAtivo('u1', 'QUIZ')).resolves.toEqual({ antes: 4, depois: 5 });
        });

        it('segunda atividade no mesmo dia não incrementa', async () => {
            prisma.sequencia.upsert.mockResolvedValue(sequencia({ sequenciaAtual: 5, ultimoDiaAtivo: dia('2026-12-24') }));

            await expect(registrarDiaAtivo('u1', 'TRANSACAO')).resolves.toEqual({ antes: 5, depois: 5 });
            expect(prisma.sequencia.updateMany).not.toHaveBeenCalled();
        });

        it('atividade simultânea que perdeu a corrida não incrementa de novo', async () => {
            prisma.sequencia.upsert.mockResolvedValue(sequencia());
            prisma.sequencia.updateMany.mockResolvedValue({ count: 0 });

            await expect(registrarDiaAtivo('u1', 'TRANSACAO')).resolves.toEqual({ antes: 4, depois: 4 });
        });

        it('streak quebrado recomeça em 1 e atualiza o recorde quando passa', async () => {
            prisma.sequencia.upsert.mockResolvedValue(
                sequencia({ sequenciaAtual: 7, maiorSequencia: 0, ultimoDiaAtivo: dia('2026-12-20') })
            );

            await expect(registrarDiaAtivo('u1', 'TRANSACAO')).resolves.toEqual({ antes: 0, depois: 1 });
            expect(prisma.sequencia.updateMany.mock.calls[0][0].data).toMatchObject({
                sequenciaAtual: 1,
                maiorSequencia: 1,
            });
        });

        it('primeira atividade cria a sequência se faltar', async () => {
            prisma.sequencia.upsert.mockResolvedValue(
                sequencia({ sequenciaAtual: 0, maiorSequencia: 0, ultimoDiaAtivo: null })
            );

            await expect(registrarDiaAtivo('u1', 'TRANSACAO')).resolves.toEqual({ antes: 0, depois: 1 });
            expect(prisma.sequencia.upsert).toHaveBeenCalledWith({
                where: { usuarioId: 'u1' },
                create: { usuarioId: 'u1' },
                update: {},
            });
        });

        it('módulo desligado não mexe no streak', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);

            await expect(registrarDiaAtivo('u1', 'TRANSACAO')).resolves.toBeNull();
            expect(prisma.sequencia.upsert).not.toHaveBeenCalled();
        });
    });

    describe('streakAtual', () => {
        it('ativo hoje', () => {
            expect(streakAtual(sequencia({ ultimoDiaAtivo: dia('2026-12-24') }), '2026-12-24')).toEqual({
                atual: 4,
                recorde: 10,
                ativoHoje: true,
                emRisco: false,
            });
        });

        it('ativo até ontem fica em risco', () => {
            expect(streakAtual(sequencia(), '2026-12-24')).toMatchObject({ atual: 4, emRisco: true, ativoHoje: false });
        });

        it('sem atividade ontem nem hoje aparece como 0, mantendo o recorde', () => {
            expect(streakAtual(sequencia({ ultimoDiaAtivo: dia('2026-12-22') }), '2026-12-24')).toEqual({
                atual: 0,
                recorde: 10,
                ativoHoje: false,
                emRisco: false,
            });
        });

        it('sem sequência devolve zeros', () => {
            expect(streakAtual(null, '2026-12-24')).toEqual({ atual: 0, recorde: 0, ativoHoje: false, emRisco: false });
        });

        it('vira o ano corretamente', () => {
            expect(streakAtual(sequencia({ ultimoDiaAtivo: dia('2026-12-31') }), '2027-01-01').emRisco).toBe(true);
        });
    });
});

describe('listarDiasAtivos', () => {
    it('busca os dias ativos da janela (hoje incluso) e devolve como YYYY-MM-DD', async () => {
        prisma.diaAtivo.findMany.mockResolvedValue([
            { dia: new Date('2026-11-20T00:00:00.000Z') },
            { dia: new Date('2026-12-24T00:00:00.000Z') },
        ]);

        await expect(listarDiasAtivos('u1', 35, '2026-12-24')).resolves.toEqual(['2026-11-20', '2026-12-24']);
        expect(prisma.diaAtivo.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { usuarioId: 'u1', dia: { gte: new Date('2026-11-20T00:00:00.000Z') } },
                orderBy: { dia: 'asc' },
            })
        );
    });
});
