jest.mock('../../../src/config/database', () => ({
    orcamento: { upsert: jest.fn(), deleteMany: jest.fn() },
}));

const prisma = require('../../../src/config/database');
const budgetRepository = require('../../../src/repositories/budgetRepository');

const mesReferencia = new Date('2026-02-01T00:00:00.000Z');

describe('budgetRepository — cliente de transação (BUG-15b)', () => {
    it('upsert e deletarForaDaLista usam o cliente da transação quando informado', async () => {
        const tx = { orcamento: { upsert: jest.fn(), deleteMany: jest.fn() } };

        await budgetRepository.upsert(
            { usuarioId: 'u1', categoriaId: 'c1', mesReferencia, limiteValor: 100 },
            tx
        );
        await budgetRepository.deletarForaDaLista('u1', mesReferencia, ['c1'], tx);

        expect(tx.orcamento.upsert).toHaveBeenCalledTimes(1);
        expect(tx.orcamento.deleteMany).toHaveBeenCalledWith({
            where: { usuarioId: 'u1', mesReferencia, categoriaId: { notIn: ['c1'] } },
        });
        expect(prisma.orcamento.upsert).not.toHaveBeenCalled();
        expect(prisma.orcamento.deleteMany).not.toHaveBeenCalled();
    });

    it('sem cliente, continua usando o prisma padrão', async () => {
        await budgetRepository.upsert({ usuarioId: 'u1', categoriaId: 'c1', mesReferencia, limiteValor: 100 });
        await budgetRepository.deletarForaDaLista('u1', mesReferencia, []);

        expect(prisma.orcamento.upsert).toHaveBeenCalledWith(
            expect.objectContaining({
                create: expect.objectContaining({ limiteValor: 100, rolloverAtivo: false, valorRollover: 0 }),
                update: { limiteValor: 100, rolloverAtivo: false },
            })
        );
        expect(prisma.orcamento.deleteMany).toHaveBeenCalledWith({ where: { usuarioId: 'u1', mesReferencia } });
    });
});
