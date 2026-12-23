const mockTx = {
    divisaoParticipante: { update: jest.fn() },
    divisao: { findFirst: jest.fn(), update: jest.fn() },
};

jest.mock('../../../src/config/database', () => ({
    $transaction: jest.fn(),
    divisaoParticipante: { update: jest.fn() },
    divisao: { findFirst: jest.fn(), update: jest.fn() },
}));

const prisma = require('../../../src/config/database');
const expenseSplitRepository = require('../../../src/repositories/expenseSplitRepository');

describe('expenseSplitRepository.registrarStatusParticipante (PULSO-TASK-196)', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        prisma.$transaction.mockImplementation(async (callback) => callback(mockTx));
    });

    it('grava participante e quitação dentro da mesma transação', async () => {
        mockTx.divisaoParticipante.update.mockResolvedValue({});
        mockTx.divisao.findFirst.mockResolvedValue({
            id: 'd1',
            status: 'ATIVA',
            participantes: [{ id: 'p1', status: 'PAGO' }, { id: 'p2', status: 'PAGO' }],
        });
        mockTx.divisao.update.mockResolvedValue({ id: 'd1', status: 'QUITADA' });

        const resultado = await expenseSplitRepository.registrarStatusParticipante('d1', 'u1', 'p1', {
            status: 'PAGO',
        });

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(mockTx.divisaoParticipante.update).toHaveBeenCalledWith({
            where: { id: 'p1' },
            data: { status: 'PAGO' },
        });
        expect(mockTx.divisao.update).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: 'd1', usuarioId: 'u1' },
                data: expect.objectContaining({ status: 'QUITADA' }),
            })
        );
        expect(prisma.divisaoParticipante.update).not.toHaveBeenCalled();
        expect(prisma.divisao.update).not.toHaveBeenCalled();
        expect(resultado).toEqual({ id: 'd1', status: 'QUITADA' });
    });

    it('reabre a divisão quitada quando um participante volta a pendente', async () => {
        mockTx.divisaoParticipante.update.mockResolvedValue({});
        mockTx.divisao.findFirst.mockResolvedValue({
            id: 'd1',
            status: 'QUITADA',
            participantes: [{ id: 'p1', status: 'PENDENTE' }, { id: 'p2', status: 'PAGO' }],
        });
        mockTx.divisao.update.mockResolvedValue({ id: 'd1', status: 'ATIVA' });

        const resultado = await expenseSplitRepository.registrarStatusParticipante('d1', 'u1', 'p1', {
            status: 'PENDENTE',
            dataPagamento: null,
        });

        expect(mockTx.divisao.update).toHaveBeenCalledWith(
            expect.objectContaining({ data: { status: 'ATIVA', quitadaEm: null } })
        );
        expect(resultado.status).toBe('ATIVA');
    });

    it('propaga a falha no meio da transação (rollback) sem gravar fora dela', async () => {
        mockTx.divisaoParticipante.update.mockResolvedValue({});
        mockTx.divisao.findFirst.mockResolvedValue({
            id: 'd1',
            status: 'ATIVA',
            participantes: [{ id: 'p1', status: 'PAGO' }],
        });
        mockTx.divisao.update.mockRejectedValue(new Error('falha ao quitar'));

        await expect(
            expenseSplitRepository.registrarStatusParticipante('d1', 'u1', 'p1', { status: 'PAGO' })
        ).rejects.toThrow('falha ao quitar');

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(prisma.divisaoParticipante.update).not.toHaveBeenCalled();
        expect(prisma.divisao.update).not.toHaveBeenCalled();
    });

    it('retorna null quando a divisão não existe para o usuário', async () => {
        mockTx.divisaoParticipante.update.mockResolvedValue({});
        mockTx.divisao.findFirst.mockResolvedValue(null);

        const resultado = await expenseSplitRepository.registrarStatusParticipante('d1', 'u1', 'p1', {
            status: 'PAGO',
        });

        expect(resultado).toBeNull();
        expect(mockTx.divisao.update).not.toHaveBeenCalled();
    });
});
