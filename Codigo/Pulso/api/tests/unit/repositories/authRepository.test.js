jest.unmock('../../../src/repositories/authRepository');
jest.mock('../../../src/config/database', () => ({
    tokenRenovacao: { create: jest.fn(), findUnique: jest.fn(), updateMany: jest.fn() },
    usuario: { findFirst: jest.fn() },
}));

const prisma = require('../../../src/config/database');
const authRepository = require('../../../src/repositories/authRepository');
const { hashToken } = require('../../../src/utils/tokenUtils');

describe('authRepository — tokens guardados como resumo', () => {
    const token = 'valor-que-so-o-aparelho-tem';

    it('grava a sessão sem o valor original', async () => {
        await authRepository.createRefreshToken({ usuarioId: 'u1', token, expiraEm: new Date() });

        const { data } = prisma.tokenRenovacao.create.mock.calls[0][0];
        expect(data.token).toBe(hashToken(token));
        expect(JSON.stringify(data)).not.toContain(token);
    });

    it('procura e revoga a sessão pelo resumo', async () => {
        prisma.tokenRenovacao.findUnique.mockResolvedValue({ usuarioId: 'u1', revogado: false });
        prisma.tokenRenovacao.updateMany.mockResolvedValue({ count: 1 });

        await authRepository.findRefreshToken(token);
        await authRepository.revokeRefreshToken(token);

        expect(prisma.tokenRenovacao.findUnique).toHaveBeenCalledWith({ where: { token: hashToken(token) } });
        expect(prisma.tokenRenovacao.updateMany.mock.calls[0][0].where).toEqual({
            token: hashToken(token),
            revogado: false,
        });
    });

    it('procura os links de verificação e de senha pelo resumo', async () => {
        await authRepository.findByVerificationToken(token);
        await authRepository.findByResetToken(token);

        expect(prisma.usuario.findFirst.mock.calls.map(([q]) => q.where)).toEqual([
            { tokenVerificacaoEmail: hashToken(token) },
            { tokenResetSenha: hashToken(token) },
        ]);
    });
});
