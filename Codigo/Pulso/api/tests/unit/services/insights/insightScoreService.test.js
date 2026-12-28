jest.mock('../../../../src/config/database', () => ({
    historicoScore: { findFirst: jest.fn(), update: jest.fn(), create: jest.fn(), findMany: jest.fn() },
}));
jest.mock('../../../../src/services/insights/insightContextService', () => ({
    ...jest.requireActual('../../../../src/services/insights/insightContextService'),
    montarContexto: jest.fn(),
}));

const prisma = require('../../../../src/config/database');
const { montarContexto } = require('../../../../src/services/insights/insightContextService');
const { registrarScoreDoDia, historicoDoScore } = require('../../../../src/services/insights/insightScoreService');
const { contextoPadrao } = require('../../../helpers/insightFixtures');

describe('insightScoreService', () => {
    describe('registrarScoreDoDia', () => {
        beforeEach(() => {
            montarContexto.mockResolvedValue(contextoPadrao());
            prisma.historicoScore.create.mockResolvedValue({ id: 'novo' });
            prisma.historicoScore.update.mockResolvedValue({ id: 'existente' });
        });

        it('cria o registro do dia quando ainda não existe', async () => {
            prisma.historicoScore.findFirst.mockResolvedValue(null);
            await registrarScoreDoDia('usuario-1', { hoje: '2026-12-15' });

            expect(montarContexto).toHaveBeenCalledWith('usuario-1', '2026-12', { hoje: '2026-12-15' });
            expect(prisma.historicoScore.create).toHaveBeenCalledWith({
                data: { usuarioId: 'usuario-1', score: expect.any(Number), detalhes: { label: expect.any(String), checklist: expect.any(Array) } },
            });
        });

        it('atualiza o registro do dia em vez de duplicar', async () => {
            prisma.historicoScore.findFirst.mockResolvedValue({ id: 'existente' });
            await registrarScoreDoDia('usuario-1', { hoje: '2026-12-15' });

            expect(prisma.historicoScore.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'existente' } }));
            expect(prisma.historicoScore.create).not.toHaveBeenCalled();
        });

        it('usuário sem movimento não ganha registro', async () => {
            montarContexto.mockResolvedValue(contextoPadrao({ transacoesPeriodo: [] }));

            expect(await registrarScoreDoDia('usuario-1', { hoje: '2026-12-15' })).toBeNull();
            expect(prisma.historicoScore.findFirst).not.toHaveBeenCalled();
        });
    });

    describe('historicoDoScore', () => {
        it('devolve um ponto por dia, com o último valor do dia', async () => {
            prisma.historicoScore.findMany.mockResolvedValue([
                { score: 60, criadoEm: new Date('2026-12-10T15:00:00.000Z') },
                { score: 64, criadoEm: new Date('2026-12-10T20:00:00.000Z') },
                { score: 70, criadoEm: new Date('2026-12-12T15:00:00.000Z') },
            ]);
            const pontos = await historicoDoScore('usuario-1', 30, { hoje: '2026-12-15' });

            expect(pontos).toEqual([
                { data: '2026-12-10', score: 64 },
                { data: '2026-12-12', score: 70 },
            ]);
            expect(prisma.historicoScore.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: expect.objectContaining({ usuarioId: 'usuario-1' }), orderBy: { criadoEm: 'asc' } })
            );
        });

        it('limita a janela entre 1 e 90 dias e usa 30 por padrão', async () => {
            prisma.historicoScore.findMany.mockResolvedValue([]);
            const janela = async (dias) => {
                await historicoDoScore('usuario-1', dias, { hoje: '2026-12-15' });
                const gte = prisma.historicoScore.findMany.mock.calls.at(-1)[0].where.criadoEm.gte;
                return Math.round((Date.parse('2026-12-15T03:00:00.000Z') - gte.getTime()) / 86400000) + 1;
            };

            expect(await janela(undefined)).toBe(30);
            expect(await janela(500)).toBe(90);
            expect(await janela(-4)).toBe(1);
        });
    });
});
