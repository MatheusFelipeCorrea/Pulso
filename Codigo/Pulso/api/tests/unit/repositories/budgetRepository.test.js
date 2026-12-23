jest.mock('../../../src/config/database', () => ({
    $transaction: jest.fn(),
    orcamento: { upsert: jest.fn(), deleteMany: jest.fn(), findMany: jest.fn() },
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

describe('budgetRepository.copiarParaMes em transação (PULSO-TASK-236)', () => {
    const mesOrigem = new Date(2026, 0, 1);
    const mesDestino = new Date(2026, 1, 1);
    let tx;

    beforeEach(() => {
        tx = { orcamento: { upsert: jest.fn() } };
        prisma.$transaction.mockImplementation(async (fn) => fn(tx));
        prisma.orcamento.findMany.mockResolvedValue([
            { categoriaId: 'c1', limiteValor: '100', rolloverAtivo: false, valorRollover: 0 },
            { categoriaId: 'c2', limiteValor: '200', rolloverAtivo: true, valorRollover: 0 },
        ]);
        prisma.transacao.groupBy.mockResolvedValue([{ categoriaId: 'c2', _sum: { valor: '150' } }]);
    });

    it('grava todos os upserts do destino dentro de uma única transação', async () => {
        tx.orcamento.upsert.mockImplementation(async ({ create }) => ({ id: create.categoriaId, ...create }));

        const criados = await budgetRepository.copiarParaMes('u1', mesOrigem, mesDestino);

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(tx.orcamento.upsert).toHaveBeenCalledTimes(2);
        expect(prisma.orcamento.upsert).not.toHaveBeenCalled();
        expect(criados.map((c) => [c.categoriaId, c.mesReferencia, c.limiteValor, c.valorRollover])).toEqual([
            ['c1', mesDestino, 100, 0],
            ['c2', mesDestino, 250, 50],
        ]);
    });

    it('falha no meio propaga o erro e nenhuma escrita sai da transação', async () => {
        tx.orcamento.upsert
            .mockResolvedValueOnce({ id: 'c1' })
            .mockRejectedValueOnce(new Error('falha no upsert'));

        await expect(budgetRepository.copiarParaMes('u1', mesOrigem, mesDestino)).rejects.toThrow(
            'falha no upsert'
        );

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(tx.orcamento.upsert).toHaveBeenCalledTimes(2);
        expect(prisma.orcamento.upsert).not.toHaveBeenCalled();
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
