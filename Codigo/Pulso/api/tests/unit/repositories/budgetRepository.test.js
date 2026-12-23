jest.mock('../../../src/config/database', () => ({
    orcamento: { upsert: jest.fn(), deleteMany: jest.fn() },
    transacao: { groupBy: jest.fn() },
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

describe('budgetRepository — gasto do mês no fuso do app (PULSO-TASK-235, BUG-21)', () => {
    const tzOriginal = process.env.TZ;

    beforeEach(() => {
        process.env.TZ = 'UTC';
    });

    afterEach(() => {
        process.env.TZ = tzOriginal;
    });

    it('calcularGastosPorCategoria usa os limites de março em America/Sao_Paulo com servidor em UTC', async () => {
        prisma.transacao.groupBy.mockResolvedValue([{ categoriaId: 'c1', _sum: { valor: '42.5' } }]);

        const gastos = await budgetRepository.calcularGastosPorCategoria('u1', new Date(2026, 2, 1));

        expect(gastos).toEqual({ c1: 42.5 });
        expect(prisma.transacao.groupBy.mock.calls[0][0].where.data).toEqual({
            gte: new Date('2026-03-01T03:00:00.000Z'),
            lte: new Date('2026-04-01T02:59:59.999Z'),
        });
    });
});
