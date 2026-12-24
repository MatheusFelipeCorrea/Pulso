jest.mock('../../../src/config/database', () => ({
    conquista: { upsert: jest.fn(), findUnique: jest.fn() },
    conquistaUsuario: { findUnique: jest.fn(), create: jest.fn() },
    sequencia: { updateMany: jest.fn() },
}));
jest.mock('../../../src/services/notificationService', () => ({ criarNotificacao: jest.fn() }));
jest.mock('../../../src/services/gamification/moduloService', () => ({ gamificacaoAtiva: jest.fn() }));
jest.mock('../../../src/services/gamification/xpService', () => ({ concederXp: jest.fn() }));

const prisma = require('../../../src/config/database');
const notificationService = require('../../../src/services/notificationService');
const moduloService = require('../../../src/services/gamification/moduloService');
const xpService = require('../../../src/services/gamification/xpService');
const gamificationService = require('../../../src/services/gamificationService');

const CONQUISTA = { id: 'c-streak', codigo: 'STREAK_7', nome: '7 dias seguidos', recompensaXp: 25 };

describe('gamificationService (PULSO-FEAT-103)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
        prisma.conquista.findUnique.mockResolvedValue(CONQUISTA);
        prisma.conquistaUsuario.findUnique.mockResolvedValue(null);
    });

    it('desbloquear conquista grava, dá o XP pelo histórico idempotente e notifica', async () => {
        await expect(gamificationService.desbloquearConquista('u1', 'STREAK_7')).resolves.toBe(CONQUISTA);

        expect(prisma.conquistaUsuario.create).toHaveBeenCalledWith({
            data: { usuarioId: 'u1', conquistaId: 'c-streak' },
        });
        expect(xpService.concederXp).toHaveBeenCalledWith('u1', {
            origem: 'CONQUISTA',
            xp: 25,
            referenciaId: 'c-streak',
            descricao: 'Conquista: 7 dias seguidos',
        });
        expect(prisma.sequencia.updateMany).not.toHaveBeenCalled();
        expect(notificationService.criarNotificacao).toHaveBeenCalledWith(
            'u1',
            expect.objectContaining({ tipo: 'CONQUISTA', linkAcao: '/achievements' })
        );
    });

    it('conquista já desbloqueada não repete', async () => {
        prisma.conquistaUsuario.findUnique.mockResolvedValue({ id: 'cu-1' });

        await expect(gamificationService.desbloquearConquista('u1', 'STREAK_7')).resolves.toBeNull();
        expect(xpService.concederXp).not.toHaveBeenCalled();
    });

    it('módulo desligado não desbloqueia nem notifica', async () => {
        moduloService.gamificacaoAtiva.mockResolvedValue(false);

        await expect(gamificationService.desbloquearConquista('u1', 'STREAK_7')).resolves.toBeNull();
        expect(prisma.conquistaUsuario.create).not.toHaveBeenCalled();
        expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
    });

    it('marco de streak abre a tela de Gamificação', async () => {
        await gamificationService.notificarStreak('u1', 7, 6);

        expect(notificationService.criarNotificacao).toHaveBeenCalledWith(
            'u1',
            expect.objectContaining({ tipo: 'STREAK', linkAcao: '/achievements', metadados: { sequenciaAtual: 7, marco: 7 } })
        );
    });
});
