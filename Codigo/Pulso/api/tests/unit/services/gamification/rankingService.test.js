jest.mock('../../../../src/config/database', () => ({
    sequencia: { findMany: jest.fn(), findUnique: jest.fn(), count: jest.fn() },
    eventoXp: { groupBy: jest.fn() },
    usuario: { findMany: jest.fn() },
    configuracaoUsuario: { findUnique: jest.fn() },
}));
jest.mock('../../../../src/services/gamification/moduloService', () => ({ gamificacaoAtiva: jest.fn() }));

const prisma = require('../../../../src/config/database');
const moduloService = require('../../../../src/services/gamification/moduloService');
const { nomePublico, comPosicoes, obterRanking } = require('../../../../src/services/gamification/rankingService');

describe('rankingService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers({ now: new Date('2026-12-24T15:00:00.000Z'), doNotFake: ['nextTick', 'setImmediate'] });
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
    });

    afterEach(() => jest.useRealTimers());

    it('nomePublico mostra só o primeiro nome e a inicial do último', () => {
        expect(nomePublico('Matheus Felipe Correa')).toBe('Matheus C.');
        expect(nomePublico('  ana  ')).toBe('ana');
        expect(nomePublico('')).toBe('Usuário Pulso');
        expect(nomePublico(null)).toBe('Usuário Pulso');
    });

    it('comPosicoes divide o lugar nos empates', () => {
        const linhas = comPosicoes([{ xp: 50 }, { xp: 30 }, { xp: 30 }, { xp: 10 }]);
        expect(linhas.map((l) => l.posicao)).toEqual([1, 2, 2, 4]);
    });

    it('com a gamificação desligada não devolve ranking', async () => {
        moduloService.gamificacaoAtiva.mockResolvedValue(false);
        await expect(obterRanking('u1')).resolves.toEqual({ ativa: false });
        expect(prisma.sequencia.findMany).not.toHaveBeenCalled();
    });

    it('quem saiu do ranking não recebe posição', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ participaRanking: false });
        prisma.sequencia.findMany.mockResolvedValue([]);
        prisma.sequencia.findUnique.mockResolvedValue({ xp: 950 });
        prisma.sequencia.count.mockResolvedValue(3);

        const ranking = await obterRanking('u1', { periodo: 'geral' });

        expect(ranking.participa).toBe(false);
        expect(ranking.voce.posicao).toBeNull();
        prisma.configuracaoUsuario.findUnique.mockReset();
    });

    describe('geral', () => {
        it('lista o topo por XP total, sem expor id/e-mail, e calcula a posição de quem pediu', async () => {
            prisma.sequencia.findMany.mockResolvedValue([
                { usuarioId: 'u2', xp: 3000, usuario: { nome: 'Ana Paula Souza' } },
                { usuarioId: 'u1', xp: 950, usuario: { nome: 'Matheus Correa' } },
            ]);
            prisma.sequencia.findUnique.mockResolvedValue({ xp: 950 });
            prisma.sequencia.count.mockResolvedValueOnce(42).mockResolvedValueOnce(1);

            const ranking = await obterRanking('u1', { periodo: 'geral' });

            expect(ranking).toMatchObject({
                ativa: true,
                periodo: 'geral',
                participantes: 42,
                voce: { posicao: 2, xp: 950, noTopo: true },
            });
            expect(ranking.topo).toEqual([
                expect.objectContaining({ posicao: 1, nome: 'Ana S.', xp: 3000, voce: false }),
                expect.objectContaining({ posicao: 2, nome: 'Matheus C.', xp: 950, voce: true }),
            ]);
            expect(ranking.topo[0].elo).toMatchObject({ tier: 'OURO', divisao: 'III' });
            expect(JSON.stringify(ranking)).not.toMatch(/u2|email/);

            const filtro = prisma.sequencia.findMany.mock.calls[0][0].where;
            expect(filtro.xp).toEqual({ gt: 0 });
            expect(filtro.usuario.OR).toHaveLength(2);
        });

        it('sem XP o usuário fica sem posição', async () => {
            prisma.sequencia.findMany.mockResolvedValue([]);
            prisma.sequencia.findUnique.mockResolvedValue(null);
            prisma.sequencia.count.mockResolvedValue(0);

            const ranking = await obterRanking('u1', { periodo: 'geral' });
            expect(ranking.voce).toMatchObject({ posicao: null, xp: 0, noTopo: false });
            expect(prisma.sequencia.count).toHaveBeenCalledTimes(1);
        });
    });

    describe('semana', () => {
        it('soma o XP dos últimos 7 dias e ordena', async () => {
            prisma.eventoXp.groupBy.mockResolvedValue([
                { usuarioId: 'u1', _sum: { xp: 40 } },
                { usuarioId: 'u2', _sum: { xp: 90 } },
                { usuarioId: 'u3', _sum: { xp: 40 } },
                { usuarioId: 'u4', _sum: { xp: 0 } },
            ]);
            prisma.usuario.findMany.mockResolvedValue([
                { id: 'u1', nome: 'Matheus Correa' },
                { id: 'u2', nome: 'Bia' },
                { id: 'u3', nome: 'Caio Lima' },
            ]);
            prisma.sequencia.findMany.mockResolvedValue([
                { usuarioId: 'u1', xp: 950 },
                { usuarioId: 'u2', xp: 100 },
            ]);
            prisma.sequencia.findUnique.mockResolvedValue({ xp: 950 });

            const ranking = await obterRanking('u1');

            expect(ranking.periodo).toBe('semana');
            expect(ranking.participantes).toBe(3);
            expect(ranking.topo.map((l) => [l.posicao, l.nome, l.xp])).toEqual([
                [1, 'Bia', 90],
                [2, 'Matheus C.', 40],
                [2, 'Caio L.', 40],
            ]);
            expect(ranking.topo[1].elo.tier).toBe('PRATA');
            expect(ranking.voce).toMatchObject({ posicao: 2, xp: 40, noTopo: true });
            expect(ranking.voce.elo.tier).toBe('PRATA');

            const where = prisma.eventoXp.groupBy.mock.calls[0][0].where;
            expect(where.dia.gte.toISOString()).toBe('2026-12-18T00:00:00.000Z');
        });

        it('sem XP na semana devolve topo vazio e sem posição', async () => {
            prisma.eventoXp.groupBy.mockResolvedValue([]);
            prisma.sequencia.findUnique.mockResolvedValue({ xp: 10 });

            const ranking = await obterRanking('u1', { periodo: 'semana' });
            expect(ranking.topo).toEqual([]);
            expect(ranking.voce).toMatchObject({ posicao: null, xp: 0, noTopo: false });
            expect(prisma.usuario.findMany).not.toHaveBeenCalled();
        });
    });
});
