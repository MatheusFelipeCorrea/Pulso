jest.mock('../../../../src/config/database', () => ({
    $transaction: jest.fn(),
    eventoXp: { count: jest.fn(), create: jest.fn() },
    sequencia: { upsert: jest.fn() },
}));
jest.mock('../../../../src/services/notificationService', () => ({ criarNotificacao: jest.fn() }));
jest.mock('../../../../src/services/gamification/moduloService', () => ({ gamificacaoAtiva: jest.fn() }));

const prisma = require('../../../../src/config/database');
const notificationService = require('../../../../src/services/notificationService');
const moduloService = require('../../../../src/services/gamification/moduloService');
const { concederXp } = require('../../../../src/services/gamification/xpService');

const TRANSACAO = { origem: 'TRANSACAO', xp: 5, referenciaId: 'tx-1', descricao: 'Transação registrada' };

describe('xpService.concederXp (PULSO-TASK-254)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // 23h10 em Brasília de 24/12 = 02h10 UTC de 25/12: o dia do XP é 24/12.
        jest.useFakeTimers({ now: new Date('2026-12-25T02:10:00.000Z'), doNotFake: ['nextTick', 'setImmediate'] });
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
        prisma.$transaction.mockImplementation((operacoes) => Promise.all(operacoes));
        prisma.eventoXp.count.mockResolvedValue(0);
        prisma.eventoXp.create.mockResolvedValue({ id: 'ev-1' });
        prisma.sequencia.upsert.mockResolvedValue({ xp: 105 });
    });

    afterEach(() => jest.useRealTimers());

    it('grava o evento no dia de São Paulo e soma no total na mesma transação', async () => {
        const resultado = await concederXp('u1', TRANSACAO);

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(prisma.eventoXp.create).toHaveBeenCalledWith({
            data: {
                usuarioId: 'u1',
                origem: 'TRANSACAO',
                xp: 5,
                referenciaId: 'tx-1',
                descricao: 'Transação registrada',
                dia: new Date('2026-12-24T00:00:00.000Z'),
            },
        });
        expect(prisma.sequencia.upsert).toHaveBeenCalledWith(
            expect.objectContaining({ where: { usuarioId: 'u1' }, update: { xp: { increment: 5 } } })
        );
        expect(resultado).toMatchObject({ xp: 5, xpTotal: 105, elo: { rotulo: 'Bronze III' } });
    });

    it('o mesmo evento duas vezes conta uma vez só (P2002 vira no-op)', async () => {
        await concederXp('u1', TRANSACAO);
        prisma.$transaction.mockRejectedValueOnce(Object.assign(new Error('duplicado'), { code: 'P2002' }));

        await expect(concederXp('u1', TRANSACAO)).resolves.toBeNull();
    });

    it('outros erros do banco sobem', async () => {
        prisma.$transaction.mockRejectedValueOnce(new Error('conexão caiu'));
        await expect(concederXp('u1', TRANSACAO)).rejects.toThrow('conexão caiu');
    });

    it('a 4ª transação do dia não dá XP', async () => {
        prisma.eventoXp.count.mockResolvedValue(3);

        await expect(concederXp('u1', TRANSACAO)).resolves.toBeNull();
        expect(prisma.eventoXp.count).toHaveBeenCalledWith({
            where: { usuarioId: 'u1', origem: 'TRANSACAO', dia: new Date('2026-12-24T00:00:00.000Z') },
        });
        expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('o limite diário vale só para transações', async () => {
        prisma.eventoXp.count.mockResolvedValue(10);
        await concederXp('u1', { origem: 'META_CONCLUIDA', xp: 100, referenciaId: 'meta-1', descricao: 'Meta' });

        expect(prisma.eventoXp.count).not.toHaveBeenCalled();
        expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('módulo desligado não recebe XP', async () => {
        moduloService.gamificacaoAtiva.mockResolvedValue(false);

        await expect(concederXp('u1', TRANSACAO)).resolves.toBeNull();
        expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('XP zero ou negativo é ignorado', async () => {
        await expect(concederXp('u1', { ...TRANSACAO, xp: 0 })).resolves.toBeNull();
        expect(moduloService.gamificacaoAtiva).not.toHaveBeenCalled();
    });

    it('ao mudar de elo avisa o usuário', async () => {
        prisma.sequencia.upsert.mockResolvedValue({ xp: 2700 });

        await concederXp('u1', { origem: 'META_CONCLUIDA', xp: 100, referenciaId: 'meta-1', descricao: 'Meta' });

        expect(notificationService.criarNotificacao).toHaveBeenCalledWith('u1', {
            tipo: 'CONQUISTA',
            titulo: 'Novo elo',
            mensagem: 'Você subiu para Ouro III!',
            linkAcao: '/achievements',
            metadados: { tier: 'OURO', divisao: 'III' },
        });
    });

    it('sem mudar de elo não notifica', async () => {
        await concederXp('u1', TRANSACAO);
        expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
    });
});
