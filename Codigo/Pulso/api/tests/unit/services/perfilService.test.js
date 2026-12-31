jest.mock('../../../src/config/database', () => ({
    tokenRenovacao: { findMany: jest.fn(), deleteMany: jest.fn() },
    configuracaoUsuario: { findUnique: jest.fn(), upsert: jest.fn() },
    $transaction: jest.fn(),
}));
jest.mock('../../../src/repositories/authRepository');
jest.mock('../../../src/services/avatarStorageService');
jest.mock('../../../src/messaging/events', () => ({
    emitEventSafely: jest.fn(),
    EVENT_QUEUES: { EMAIL: 'email' },
}));
jest.mock('../../../src/realtime/emitters', () => ({ disconnectUserSockets: jest.fn() }));

const bcrypt = require('bcryptjs');
const prisma = require('../../../src/config/database');
const authRepository = require('../../../src/repositories/authRepository');
const { emitEventSafely } = require('../../../src/messaging/events');
const perfilService = require('../../../src/services/perfilService');
const { hashToken } = require('../../../src/utils/tokenUtils');

const senhaHash = bcrypt.hashSync('Senha@123', 4);
const usuario = (extra = {}) => ({ id: 'u1', nome: 'Ana', email: 'a@x.com', senhaHash, ...extra });

beforeEach(() => {
    jest.clearAllMocks();
    authRepository.findById.mockResolvedValue(usuario());
    prisma.tokenRenovacao.findMany.mockResolvedValue([]);
});

describe('trocarSenha', () => {
    it('não altera nada com a senha atual errada', async () => {
        await expect(
            perfilService.trocarSenha('u1', { senhaAtual: 'x', novaSenha: 'Nova@1234' }, 'atual')
        ).rejects.toMatchObject({ statusCode: 400 });
        expect(authRepository.updateUser).not.toHaveBeenCalled();
    });

    it('recusa a nova senha igual à atual', async () => {
        await expect(
            perfilService.trocarSenha('u1', { senhaAtual: 'Senha@123', novaSenha: 'Senha@123' }, 'atual')
        ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('mantém só a sessão atual e avisa por email', async () => {
        await perfilService.trocarSenha('u1', { senhaAtual: 'Senha@123', novaSenha: 'Nova@1234' }, 'atual');

        expect(prisma.tokenRenovacao.deleteMany).toHaveBeenCalledWith({
            where: { usuarioId: 'u1', token: { not: hashToken('atual') } },
        });
        expect(emitEventSafely).toHaveBeenCalledWith('email', { template: 'password-changed', email: 'a@x.com' });
    });
});

describe('encerrarSessao', () => {
    beforeEach(() => {
        prisma.tokenRenovacao.findMany.mockResolvedValue([
            { id: 't1', sessaoId: 's1', token: hashToken('atual') },
            { id: 't2', sessaoId: 's2', token: hashToken('outro') },
        ]);
    });

    it('não encontra sessão que não é do usuário', async () => {
        await expect(perfilService.encerrarSessao('u1', 'alheia', 'atual')).rejects.toMatchObject({ statusCode: 404 });
        expect(prisma.tokenRenovacao.deleteMany).not.toHaveBeenCalled();
    });

    it('recusa encerrar a própria sessão', async () => {
        await expect(perfilService.encerrarSessao('u1', 's1', 'atual')).rejects.toMatchObject({ statusCode: 400 });
    });

    it('apaga o token, sem marcá-lo como revogado', async () => {
        await perfilService.encerrarSessao('u1', 's2', 'atual');

        expect(prisma.tokenRenovacao.deleteMany).toHaveBeenCalledWith({
            where: { usuarioId: 'u1', OR: [{ id: 't2' }, { sessaoId: 's2' }] },
        });
    });
});

describe('transferirGrupos', () => {
    const tx = () => ({
        grupo: { findMany: jest.fn(), delete: jest.fn(), update: jest.fn() },
        membroGrupo: { update: jest.fn() },
    });

    it('passa o grupo ao membro mais antigo', async () => {
        const db = tx();
        db.grupo.findMany.mockResolvedValue([
            {
                id: 'g1',
                criadorId: 'u1',
                membros: [
                    { id: 'm1', usuarioId: 'u1', papel: 'ADMIN' },
                    { id: 'm2', usuarioId: 'u2', papel: 'MEMBRO' },
                    { id: 'm3', usuarioId: 'u3', papel: 'MEMBRO' },
                ],
            },
        ]);

        await perfilService.transferirGrupos(db, 'u1');

        expect(db.membroGrupo.update).toHaveBeenCalledWith({ where: { id: 'm2' }, data: { papel: 'ADMIN' } });
        expect(db.grupo.update).toHaveBeenCalledWith({ where: { id: 'g1' }, data: { criadorId: 'u2' } });
        expect(db.grupo.delete).not.toHaveBeenCalled();
    });

    it('apaga o grupo em que só existe a própria pessoa', async () => {
        const db = tx();
        db.grupo.findMany.mockResolvedValue([
            { id: 'g1', criadorId: 'u1', membros: [{ id: 'm1', usuarioId: 'u1', papel: 'ADMIN' }] },
        ]);

        await perfilService.transferirGrupos(db, 'u1');

        expect(db.grupo.delete).toHaveBeenCalledWith({ where: { id: 'g1' } });
    });
});

describe('excluirConta', () => {
    it('exige a senha em conta com senha', async () => {
        await expect(perfilService.excluirConta('u1', { confirmacao: 'EXCLUIR' })).rejects.toMatchObject({
            statusCode: 400,
        });
        expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('exige a palavra EXCLUIR em conta só com Google', async () => {
        authRepository.findById.mockResolvedValue(usuario({ senhaHash: null }));

        await expect(perfilService.excluirConta('u1', { confirmacao: 'excluir' })).rejects.toMatchObject({
            statusCode: 400,
        });
        await perfilService.excluirConta('u1', { confirmacao: 'EXCLUIR' });
        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    });
});
