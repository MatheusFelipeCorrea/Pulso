jest.mock('../../../../src/config/database', () => ({
    sequencia: { findUnique: jest.fn() },
    conquistaUsuario: { count: jest.fn(), findMany: jest.fn() },
    conquista: { count: jest.fn() },
    eventoXp: { findMany: jest.fn() },
    diaAtivo: { findMany: jest.fn() },
}));
jest.mock('../../../../src/services/gamification/moduloService', () => ({
    gamificacaoAtiva: jest.fn(),
    definirAtiva: jest.fn(),
}));
jest.mock('../../../../src/services/gamification/conquistasService', () => ({ garantirSincronizado: jest.fn() }));
jest.mock('../../../../src/services/gamification/challengeService', () => ({ obterDesafioAtual: jest.fn() }));
jest.mock('../../../../src/services/gamification/quizService', () => ({ situacaoDeHoje: jest.fn() }));
jest.mock('../../../../src/services/gamification/tipService', () => ({ obterDicaDoDia: jest.fn() }));
jest.mock('../../../../src/utils/logger', () => ({ error: jest.fn() }));

const prisma = require('../../../../src/config/database');
const moduloService = require('../../../../src/services/gamification/moduloService');
const conquistasService = require('../../../../src/services/gamification/conquistasService');
const challengeService = require('../../../../src/services/gamification/challengeService');
const quizService = require('../../../../src/services/gamification/quizService');
const tipService = require('../../../../src/services/gamification/tipService');
const logger = require('../../../../src/utils/logger');
const resumoService = require('../../../../src/services/gamification/resumoService');

describe('resumoService (PULSO-TASK-256)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers({ now: new Date('2026-12-24T15:00:00.000Z'), doNotFake: ['nextTick', 'setImmediate'] });
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
        challengeService.obterDesafioAtual.mockResolvedValue(null);
        quizService.situacaoDeHoje.mockResolvedValue(null);
        tipService.obterDicaDoDia.mockResolvedValue(null);
        prisma.diaAtivo.findMany.mockResolvedValue([
            { dia: new Date('2026-12-23T00:00:00.000Z') },
            { dia: new Date('2026-12-24T00:00:00.000Z') },
        ]);
    });

    afterEach(() => jest.useRealTimers());

    describe('obterResumo', () => {
        it('junta streak, elo e conquistas no formato do contrato', async () => {
            prisma.sequencia.findUnique.mockResolvedValue({
                sequenciaAtual: 12,
                maiorSequencia: 30,
                xp: 3150,
                ultimoDiaAtivo: new Date('2026-12-24T00:00:00.000Z'),
            });
            prisma.conquistaUsuario.count.mockResolvedValue(21);
            prisma.conquista.count.mockResolvedValue(76);
            prisma.conquistaUsuario.findMany.mockResolvedValue([
                {
                    desbloqueadaEm: new Date('2026-12-20T13:10:00.000Z'),
                    conquista: { codigo: 'STREAK_7', nome: '7 dias seguidos', icone: 'Flame', raridade: 'RARA' },
                },
            ]);

            await expect(resumoService.obterResumo('u1')).resolves.toEqual({
                ativa: true,
                streak: { atual: 12, recorde: 30, ativoHoje: true, emRisco: false },
                xp: {
                    total: 3150,
                    elo: {
                        tier: 'OURO',
                        divisao: 'III',
                        rotulo: 'Ouro III',
                        inicio: 2700,
                        proximo: { rotulo: 'Ouro II', xp: 3500 },
                        progresso: 56.25,
                    },
                },
                conquistas: {
                    desbloqueadas: 21,
                    total: 76,
                    recentes: [
                        {
                            codigo: 'STREAK_7',
                            nome: '7 dias seguidos',
                            icone: 'Flame',
                            raridade: 'RARA',
                            desbloqueadaEm: '2026-12-20T13:10:00.000Z',
                        },
                    ],
                },
                desafio: null,
                quizHoje: null,
                dica: null,
                atividade: { dias: 35, ativos: ['2026-12-23', '2026-12-24'] },
            });
            expect(prisma.conquistaUsuario.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: { usuarioId: 'u1' }, take: 5 })
            );
        });

        it('usuário sem sequência começa em Bronze III com streak 0', async () => {
            prisma.sequencia.findUnique.mockResolvedValue(null);
            prisma.conquistaUsuario.count.mockResolvedValue(0);
            prisma.conquista.count.mockResolvedValue(3);
            prisma.conquistaUsuario.findMany.mockResolvedValue([]);

            const resumo = await resumoService.obterResumo('u1');
            expect(resumo.streak.atual).toBe(0);
            expect(resumo.xp).toMatchObject({ total: 0, elo: { rotulo: 'Bronze III' } });
        });

        it('inclui quiz de hoje e dica do dia; cada bloco falha sozinho', async () => {
            prisma.sequencia.findUnique.mockResolvedValue(null);
            prisma.conquistaUsuario.count.mockResolvedValue(0);
            prisma.conquista.count.mockResolvedValue(3);
            prisma.conquistaUsuario.findMany.mockResolvedValue([]);

            const quizHoje = { status: 'EM_ANDAMENTO', respondidas: 3 };
            const dica = { codigo: 'DICA_ORCAMENTO_01', texto: 'Planeje.' };
            quizService.situacaoDeHoje.mockResolvedValue(quizHoje);
            tipService.obterDicaDoDia.mockResolvedValue(dica);
            await expect(resumoService.obterResumo('u1')).resolves.toMatchObject({ quizHoje, dica });

            quizService.situacaoDeHoje.mockRejectedValue(new Error('quiz fora'));
            tipService.obterDicaDoDia.mockRejectedValue(new Error('dica fora'));
            await expect(resumoService.obterResumo('u1')).resolves.toMatchObject({ ativa: true, quizHoje: null, dica: null });
            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('quiz de hoje falhou para u1: quiz fora'));
            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('dica do dia falhou para u1: dica fora'));
        });

        it('inclui o desafio do mês e sobrevive à falha dele', async () => {
            prisma.sequencia.findUnique.mockResolvedValue(null);
            prisma.conquistaUsuario.count.mockResolvedValue(0);
            prisma.conquista.count.mockResolvedValue(3);
            prisma.conquistaUsuario.findMany.mockResolvedValue([]);

            const desafio = { id: 'd1', modelo: 'DIAS_ATIVOS', progresso: 20 };
            challengeService.obterDesafioAtual.mockResolvedValue(desafio);
            await expect(resumoService.obterResumo('u1')).resolves.toMatchObject({ desafio });

            challengeService.obterDesafioAtual.mockRejectedValue(new Error('banco fora'));
            await expect(resumoService.obterResumo('u1')).resolves.toMatchObject({ ativa: true, desafio: null });
            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('banco fora'));
        });

        it('módulo desligado responde só { ativa: false }', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);

            await expect(resumoService.obterResumo('u1')).resolves.toEqual({ ativa: false });
            expect(challengeService.obterDesafioAtual).not.toHaveBeenCalled();
            expect(prisma.sequencia.findUnique).not.toHaveBeenCalled();
        });
    });

    describe('listarHistorico', () => {
        it('busca os últimos N dias (hoje incluso) e soma o XP', async () => {
            prisma.eventoXp.findMany.mockResolvedValue([
                {
                    id: 'e2',
                    origem: 'TRANSACAO',
                    descricao: 'Transação registrada',
                    xp: 5,
                    dia: new Date('2026-12-24T00:00:00.000Z'),
                    criadoEm: new Date('2026-12-24T14:00:00.000Z'),
                },
                {
                    id: 'e1',
                    origem: 'META_CONCLUIDA',
                    descricao: 'Meta concluída: Viagem',
                    xp: 100,
                    dia: new Date('2026-12-18T00:00:00.000Z'),
                    criadoEm: new Date('2026-12-18T20:00:00.000Z'),
                },
            ]);

            const historico = await resumoService.listarHistorico('u1', { dias: 7 });

            expect(prisma.eventoXp.findMany).toHaveBeenCalledWith({
                where: { usuarioId: 'u1', dia: { gte: new Date('2026-12-18T00:00:00.000Z') } },
                orderBy: { criadoEm: 'desc' },
                take: 200,
            });
            expect(historico).toEqual({
                dias: 7,
                totalXp: 105,
                eventos: [
                    {
                        id: 'e2',
                        origem: 'TRANSACAO',
                        descricao: 'Transação registrada',
                        xp: 5,
                        dia: '2026-12-24',
                        criadoEm: '2026-12-24T14:00:00.000Z',
                    },
                    expect.objectContaining({ id: 'e1', dia: '2026-12-18' }),
                ],
            });
        });

        it('módulo desligado devolve lista vazia', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);

            await expect(resumoService.listarHistorico('u1', { dias: 7 })).resolves.toEqual({
                dias: 7,
                totalXp: 0,
                eventos: [],
            });
            expect(prisma.eventoXp.findMany).not.toHaveBeenCalled();
        });
    });

    it('preferências leem e gravam pelo moduloService', async () => {
        moduloService.definirAtiva.mockResolvedValue({ ativa: false });

        await expect(resumoService.obterPreferencias('u1')).resolves.toEqual({ ativa: true });
        await expect(resumoService.atualizarPreferencias('u1', { ativa: false })).resolves.toEqual({ ativa: false });
        expect(moduloService.definirAtiva).toHaveBeenCalledWith('u1', false);
        expect(conquistasService.garantirSincronizado).not.toHaveBeenCalled();
    });

    it('ligar o módulo sincroniza as conquistas do histórico (PULSO-TASK-258)', async () => {
        moduloService.definirAtiva.mockResolvedValue({ ativa: true });

        await resumoService.atualizarPreferencias('u1', { ativa: true });

        expect(conquistasService.garantirSincronizado).toHaveBeenCalledWith('u1');
    });
});
