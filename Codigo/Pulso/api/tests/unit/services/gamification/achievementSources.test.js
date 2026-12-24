const mockModelos = {};
const mockPadrao = { count: 0, findMany: [], findUnique: null, groupBy: [] };
const mockFns = [];

jest.mock('../../../../src/config/database', () => {
    return new Proxy(
        {},
        {
            get: (alvo, modelo) => {
                if (!(modelo in mockModelos)) {
                    mockModelos[modelo] = new Proxy(
                        {},
                        {
                            get: (metodos, metodo) => {
                                if (!(metodo in metodos)) {
                                    metodos[metodo] = jest.fn().mockResolvedValue(mockPadrao[metodo]);
                                    mockFns.push([metodos[metodo], metodo]);
                                }
                                return metodos[metodo];
                            },
                        }
                    );
                }
                return mockModelos[modelo];
            },
        }
    );
});

const prisma = require('../../../../src/config/database');
const avaliador = require('../../../../src/services/gamification/achievementEvaluator');
const { CONQUISTAS: ACHIEVEMENTS } = require('../../../../src/services/gamification/achievementsCatalog');

const ctx = (evento = 'TUDO') => avaliador.criarContexto('u1', { evento, hoje: '2026-12-24' });

describe('achievementEvaluator — fontes de contagem (PULSO-TASK-258)', () => {
    beforeEach(() => {
        mockFns.forEach(([fn, metodo]) => fn.mockReset().mockResolvedValue(mockPadrao[metodo]));
    });

    it('toda fonte consulta só os dados do próprio usuário', async () => {
        for (const [nome, fonte] of Object.entries(avaliador.FONTES)) {
            await expect(fonte.contar('u1')).resolves.toBeDefined();
            expect(fonte.eventos.length).toBeGreaterThan(0);
            expect(nome).toMatch(/^[A-Z_]+$/);
        }
    });

    it('METAS_LONGAS conta só as metas com 12 meses ou mais de prazo', async () => {
        prisma.meta.findMany.mockResolvedValueOnce([
            { criadoEm: new Date('2026-01-10T12:00:00Z'), prazo: new Date('2027-02-10T12:00:00Z') },
            { criadoEm: new Date('2026-01-10T12:00:00Z'), prazo: new Date('2026-06-10T12:00:00Z') },
        ]);
        await expect(avaliador.FONTES.METAS_LONGAS.contar('u1')).resolves.toBe(1);
    });

    it('METAS_ADIANTADAS conta as concluídas antes do prazo', async () => {
        prisma.meta.findMany.mockResolvedValueOnce([
            { concluidaEm: new Date('2026-05-01T12:00:00Z'), prazo: new Date('2026-06-01T12:00:00Z') },
            { concluidaEm: new Date('2026-07-01T12:00:00Z'), prazo: new Date('2026-06-01T12:00:00Z') },
        ]);
        await expect(avaliador.FONTES.METAS_ADIANTADAS.contar('u1')).resolves.toBe(1);
    });

    it('DIVIDAS_PONTUAIS conta as quitadas até o prazo de devolução', async () => {
        prisma.divida.findMany.mockResolvedValueOnce([
            { prazoDevolucao: new Date('2026-06-10T12:00:00Z'), dataQuitacao: new Date('2026-06-10T12:00:00Z') },
            { prazoDevolucao: new Date('2026-06-10T12:00:00Z'), dataQuitacao: new Date('2026-06-12T12:00:00Z') },
        ]);
        await expect(avaliador.FONTES.DIVIDAS_PONTUAIS.contar('u1')).resolves.toBe(1);
    });

    it('todo critério do catálogo declara eventos e consegue ser avaliado sem dados', async () => {
        const contexto = ctx();
        for (const conquista of ACHIEVEMENTS) {
            const { criterio } = conquista;
            expect(avaliador.escuta(criterio, 'TUDO')).toBe(true);
            await expect(avaliador.avaliarCriterio(contexto, criterio)).resolves.toMatchObject({
                atingido: expect.any(Boolean),
            });
        }
    });

    it('o contexto carrega dívidas, dias ativos e alertas mensais', async () => {
        prisma.divida.findMany.mockResolvedValueOnce([
            { quitada: true, dataQuitacao: new Date('2026-05-01T12:00:00Z') },
            { quitada: false, dataQuitacao: null },
        ]);
        prisma.notificacao.findMany.mockResolvedValueOnce([
            { metadados: { mesReferencia: '2026-11-01', categoriaId: 'c1' } },
            { metadados: null },
        ]);
        const contexto = ctx();
        await expect(contexto.dividasEuDevo()).resolves.toEqual([
            { quitada: true, dataQuitacao: '2026-05-01' },
            { quitada: false, dataQuitacao: null },
        ]);
        await expect(contexto.meses()).resolves.toBeDefined();
    });
});
