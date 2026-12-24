jest.mock('../../../../src/config/database', () => ({
    conquistaUsuario: { findMany: jest.fn() },
    sequencia: { findUnique: jest.fn(), upsert: jest.fn() },
    usuario: { findMany: jest.fn() },
}));
jest.mock('../../../../src/services/notificationService', () => ({ criarNotificacao: jest.fn() }));
jest.mock('../../../../src/services/gamification/moduloService', () => ({ gamificacaoAtiva: jest.fn() }));
jest.mock('../../../../src/services/gamificationService', () => ({
    garantirCatalogoConquistas: jest.fn(),
    desbloquearConquista: jest.fn(),
}));
jest.mock('../../../../src/services/gamification/achievementEvaluator', () => ({
    criarContexto: jest.fn(() => ({})),
    escuta: jest.fn(),
    avaliarCriterio: jest.fn(),
}));
jest.mock('../../../../src/utils/logger', () => ({ error: jest.fn() }));

const prisma = require('../../../../src/config/database');
const notificationService = require('../../../../src/services/notificationService');
const moduloService = require('../../../../src/services/gamification/moduloService');
const gamificationService = require('../../../../src/services/gamificationService');
const avaliador = require('../../../../src/services/gamification/achievementEvaluator');
const logger = require('../../../../src/utils/logger');
const conquistasService = require('../../../../src/services/gamification/conquistasService');

const ATINGIDAS = new Set(['PRIMEIRA_TRANSACAO', 'TRANSACOES_10', 'STREAK_3']);

const desbloqueada = (codigo, quando = '2026-12-01T10:00:00.000Z') => ({
    desbloqueadaEm: new Date(quando),
    conquista: { codigo },
});

describe('conquistasService (PULSO-TASK-258)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
        prisma.conquistaUsuario.findMany.mockResolvedValue([]);
        prisma.sequencia.findUnique.mockResolvedValue({ conquistasSincronizadasEm: new Date() });
        avaliador.escuta.mockReturnValue(true);
        avaliador.avaliarCriterio.mockImplementation(async (_ctx, criterio) => ({
            atingido: criterio.__atingido ?? false,
            atual: 0,
            alvo: 1,
        }));
        gamificationService.desbloquearConquista.mockImplementation(async (_u, codigo) =>
            ATINGIDAS.has(codigo) ? { codigo } : null
        );
    });

    const marcarAtingidas = () => {
        avaliador.avaliarCriterio.mockImplementation(async (_ctx, criterio) => {
            const { CONQUISTAS } = require('../../../../src/services/gamification/achievementsCatalog');
            const codigo = CONQUISTAS.find((c) => c.criterio === criterio).codigo;
            return { atingido: ATINGIDAS.has(codigo), atual: 0, alvo: 1 };
        });
    };

    describe('avaliarEvento', () => {
        it('desbloqueia e notifica cada conquista cumprida no evento', async () => {
            marcarAtingidas();

            await expect(conquistasService.avaliarEvento('u1', 'TRANSACAO')).resolves.toEqual([
                'PRIMEIRA_TRANSACAO',
                'STREAK_3',
                'TRANSACOES_10',
            ]);
            expect(gamificationService.desbloquearConquista).toHaveBeenCalledWith('u1', 'PRIMEIRA_TRANSACAO', {});
            expect(avaliador.escuta).toHaveBeenCalledWith(expect.any(Object), 'TRANSACAO');
        });

        it('não reavalia o que já foi desbloqueado', async () => {
            prisma.conquistaUsuario.findMany.mockResolvedValue([desbloqueada('PRIMEIRA_TRANSACAO')]);
            marcarAtingidas();

            await conquistasService.avaliarEvento('u1', 'TRANSACAO');

            const avaliados = avaliador.avaliarCriterio.mock.calls.length;
            expect(avaliados).toBe(75);
            expect(gamificationService.desbloquearConquista).not.toHaveBeenCalledWith('u1', 'PRIMEIRA_TRANSACAO', expect.anything());
        });

        it('conquistas de elo são avaliadas por último (o XP das outras pode subir o elo)', async () => {
            await conquistasService.avaliarEvento('u1', 'TUDO');
            const tipos = avaliador.avaliarCriterio.mock.calls.map(([, criterio]) => criterio.tipo);
            expect(tipos.slice(-2)).toEqual(['ELO', 'ELO']);
        });

        it('módulo desligado não avalia nada', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(conquistasService.avaliarEvento('u1', 'TRANSACAO')).resolves.toEqual([]);
            expect(avaliador.avaliarCriterio).not.toHaveBeenCalled();
        });

        it('antes da primeira sincronização o evento vira a sincronização (resumo único)', async () => {
            prisma.sequencia.findUnique.mockResolvedValue(null);
            marcarAtingidas();

            await conquistasService.avaliarEvento('u1', 'TRANSACAO');

            expect(gamificationService.desbloquearConquista).toHaveBeenCalledWith('u1', 'TRANSACOES_10', {
                notificar: false,
                silencioso: true,
            });
            expect(notificationService.criarNotificacao).toHaveBeenCalledTimes(1);
        });
    });

    describe('sincronizarConquistas', () => {
        it('desbloqueia o histórico sem avisos individuais e manda 1 notificação de resumo', async () => {
            marcarAtingidas();

            await expect(conquistasService.sincronizarConquistas('u1')).resolves.toHaveLength(3);

            expect(notificationService.criarNotificacao).toHaveBeenCalledTimes(1);
            expect(notificationService.criarNotificacao).toHaveBeenCalledWith('u1', {
                tipo: 'CONQUISTA',
                titulo: 'Conquistas',
                mensagem: 'Você já tinha 3 conquistas! Veja todas na tela de Gamificação.',
                linkAcao: '/achievements',
                metadados: { sincronizacao: true, codigos: expect.any(Array) },
            });
            expect(prisma.sequencia.upsert).toHaveBeenCalledWith({
                where: { usuarioId: 'u1' },
                create: { usuarioId: 'u1', conquistasSincronizadasEm: expect.any(Date) },
                update: { conquistasSincronizadasEm: expect.any(Date) },
            });
        });

        it('uma conquista só: a notificação diz qual', async () => {
            avaliador.avaliarCriterio.mockImplementation(async (_ctx, criterio) => ({
                atingido: criterio.tipo === 'CONTAGEM' && criterio.fonte === 'TRANSACOES' && criterio.min === 1,
                atual: 0,
                alvo: 1,
            }));

            await conquistasService.sincronizarConquistas('u1');

            expect(notificationService.criarNotificacao).toHaveBeenCalledWith(
                'u1',
                expect.objectContaining({ mensagem: 'Nova conquista: Primeiro passo!' })
            );
        });

        it('nada a desbloquear: marca como sincronizado e não notifica', async () => {
            await expect(conquistasService.sincronizarConquistas('u1')).resolves.toEqual([]);
            expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
            expect(prisma.sequencia.upsert).toHaveBeenCalled();
        });

        it('garantirSincronizado não repete para quem já sincronizou', async () => {
            await expect(conquistasService.garantirSincronizado('u1')).resolves.toEqual([]);
            expect(avaliador.avaliarCriterio).not.toHaveBeenCalled();
        });
    });

    describe('listarConquistas', () => {
        it('catálogo com status, data e progresso das bloqueadas', async () => {
            prisma.conquistaUsuario.findMany.mockResolvedValue([desbloqueada('PRIMEIRA_META')]);
            avaliador.avaliarCriterio.mockResolvedValue({ atingido: false, atual: 4, alvo: 10 });

            const lista = await conquistasService.listarConquistas('u1');

            expect(lista).toMatchObject({ ativa: true, total: 76, desbloqueadas: 1 });
            expect(lista.categorias.find((c) => c.categoria === 'PRIMEIROS_PASSOS')).toEqual({
                categoria: 'PRIMEIROS_PASSOS',
                total: 8,
                desbloqueadas: 1,
            });
            expect(lista.conquistas.find((c) => c.codigo === 'PRIMEIRA_META')).toMatchObject({
                desbloqueada: true,
                desbloqueadaEm: '2026-12-01T10:00:00.000Z',
                progresso: null,
            });
            expect(lista.conquistas.find((c) => c.codigo === 'TRANSACOES_10')).toMatchObject({
                desbloqueada: false,
                progresso: { atual: 4, alvo: 10 },
                raridade: 'COMUM',
                icone: 'ListPlus',
            });
            expect(avaliador.avaliarCriterio).toHaveBeenCalledTimes(75);
        });

        it('módulo desligado', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(conquistasService.listarConquistas('u1')).resolves.toEqual({ ativa: false });
        });
    });

    describe('executarJobDiario', () => {
        it('em lotes: sincroniza quem nunca sincronizou e reavalia os demais; dia 1 inclui os mensais', async () => {
            prisma.usuario.findMany
                .mockResolvedValueOnce([
                    { id: 'novo', sequencia: null },
                    { id: 'antigo', sequencia: { conquistasSincronizadasEm: new Date() } },
                ])
                .mockResolvedValueOnce([]);

            const resumo = await conquistasService.executarJobDiario({ hoje: '2027-01-01' });

            expect(resumo).toMatchObject({ usuarios: 2, sincronizados: 1, falhas: 0 });
            expect(prisma.usuario.findMany.mock.calls[0][0].where).toEqual({
                OR: [{ configuracoes: null }, { configuracoes: { gamificacaoAtiva: true } }],
            });
            const eventos = avaliador.escuta.mock.calls.map(([, evento]) => evento);
            expect(new Set(eventos)).toEqual(new Set(['TUDO', 'DIARIO', 'MENSAL']));
        });

        it('fora do dia 1 só os diários; rodar de novo não duplica (o desbloqueio é idempotente)', async () => {
            prisma.usuario.findMany.mockResolvedValue([{ id: 'antigo', sequencia: { conquistasSincronizadasEm: new Date() } }]);
            gamificationService.desbloquearConquista.mockResolvedValue(null);
            avaliador.avaliarCriterio.mockResolvedValue({ atingido: true, atual: 1, alvo: 1 });

            const primeira = await conquistasService.executarJobDiario({ hoje: '2026-12-24' });
            expect(primeira.desbloqueadas).toBe(0);
            expect(new Set(avaliador.escuta.mock.calls.map(([, e]) => e))).toEqual(new Set(['DIARIO']));
        });

        it('falha de um usuário não para o lote', async () => {
            prisma.usuario.findMany
                .mockResolvedValueOnce([
                    { id: 'quebra', sequencia: { conquistasSincronizadasEm: new Date() } },
                    { id: 'ok', sequencia: { conquistasSincronizadasEm: new Date() } },
                ])
                .mockResolvedValueOnce([]);
            prisma.conquistaUsuario.findMany.mockRejectedValueOnce(new Error('timeout'));

            const resumo = await conquistasService.executarJobDiario({ hoje: '2026-12-24' });

            expect(resumo).toMatchObject({ usuarios: 2, falhas: 1 });
            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('quebra'));
        });
    });
});
