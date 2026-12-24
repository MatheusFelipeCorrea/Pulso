jest.mock('../../../../src/config/database', () => ({
    configuracaoUsuario: { findUnique: jest.fn(), upsert: jest.fn() },
    sequencia: { updateMany: jest.fn() },
}));

const prisma = require('../../../../src/config/database');
const { gamificacaoAtiva, definirAtiva } = require('../../../../src/services/gamification/moduloService');

describe('moduloService (PULSO-TASK-255)', () => {
    beforeEach(() => jest.clearAllMocks());

    it('lê a preferência do usuário e, sem configuração, vale ligado', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValueOnce({ gamificacaoAtiva: false });
        await expect(gamificacaoAtiva('u1')).resolves.toBe(false);

        prisma.configuracaoUsuario.findUnique.mockResolvedValueOnce(null);
        await expect(gamificacaoAtiva('u1')).resolves.toBe(true);
    });

    it('desligar só grava a preferência (nada é zerado)', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ gamificacaoAtiva: true });

        await expect(definirAtiva('u1', false)).resolves.toEqual({ ativa: false });
        expect(prisma.configuracaoUsuario.upsert).toHaveBeenCalledWith({
            where: { usuarioId: 'u1' },
            create: { usuarioId: 'u1', gamificacaoAtiva: false },
            update: { gamificacaoAtiva: false },
        });
        expect(prisma.sequencia.updateMany).not.toHaveBeenCalled();
    });

    it('religar recomeça só o streak; XP, conquistas e histórico ficam intactos', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ gamificacaoAtiva: false });

        await expect(definirAtiva('u1', true)).resolves.toEqual({ ativa: true });
        expect(prisma.sequencia.updateMany).toHaveBeenCalledWith({
            where: { usuarioId: 'u1' },
            data: { sequenciaAtual: 0, ultimoDiaAtivo: null },
        });
    });

    it('ligar quem já está ligado não mexe no streak', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ gamificacaoAtiva: true });

        await definirAtiva('u1', true);
        expect(prisma.sequencia.updateMany).not.toHaveBeenCalled();
    });
});
