jest.mock('../../../src/config/database', () => ({
    $transaction: jest.fn(),
    transacao: { groupBy: jest.fn() },
    configuracaoUsuario: { findUnique: jest.fn() },
}));
jest.mock('../../../src/repositories/purchasePlanningRepository');
jest.mock('../../../src/repositories/categoryRepository');
jest.mock('../../../src/repositories/metaRepository');
jest.mock('../../../src/repositories/transactionRepository');
jest.mock('../../../src/services/purchaseItemImageService', () => ({
    resolvePurchaseItemImage: jest.fn(),
}));
jest.mock('../../../src/services/purchaseItemImageStorageService', () => ({
    storePurchaseItemImage: jest.fn(),
}));

const prisma = require('../../../src/config/database');
const purchasePlanningRepository = require('../../../src/repositories/purchasePlanningRepository');
const categoryRepository = require('../../../src/repositories/categoryRepository');
const metaRepository = require('../../../src/repositories/metaRepository');
const transactionRepository = require('../../../src/repositories/transactionRepository');
const purchasePlanningService = require('../../../src/services/purchasePlanningService');

const itemBase = (overrides = {}) => ({
    id: 'item-1',
    usuarioId: 'u1',
    nome: 'Notebook',
    valorEstimado: 3000,
    prioridade: 'ALTA',
    categoria: 'TECNOLOGIA',
    status: 'DESEJADO',
    metaId: null,
    simularParcelas: true,
    parcelas: 12,
    ...overrides,
});

describe('purchasePlanningService', () => {
    const txMock = { __tx: true };

    beforeEach(() => {
        jest.clearAllMocks();
        prisma.$transaction.mockImplementation((callback) => callback(txMock));
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ rendaMensalPlanejada: 5000 });
        prisma.transacao.groupBy.mockResolvedValue([
            { tipo: 'RECEITA', _sum: { valor: 5000 } },
            { tipo: 'DESPESA', _sum: { valor: 3000 } },
        ]);
    });

    it('calcula sobra mensal como média dos últimos 3 meses (RN-088)', async () => {
        prisma.transacao.groupBy
            .mockResolvedValueOnce([
                { tipo: 'RECEITA', _sum: { valor: 5000 } },
                { tipo: 'DESPESA', _sum: { valor: 4000 } },
            ])
            .mockResolvedValueOnce([
                { tipo: 'RECEITA', _sum: { valor: 5000 } },
                { tipo: 'DESPESA', _sum: { valor: 3000 } },
            ])
            .mockResolvedValueOnce([
                { tipo: 'RECEITA', _sum: { valor: 5000 } },
                { tipo: 'DESPESA', _sum: { valor: 2000 } },
            ]);

        const contexto = await purchasePlanningService.montarContexto('u1');

        expect(contexto.sobraMensal).toBe(2000);
        expect(prisma.transacao.groupBy).toHaveBeenCalledTimes(3);
    });

    it('conclui meta vinculada ao marcar item como comprado (RN-093)', async () => {
        purchasePlanningRepository.buscarPorId.mockResolvedValue(
            itemBase({ metaId: 'meta-1' })
        );
        categoryRepository.listarPorUsuario.mockResolvedValue([
            { id: 'cat-compras', nome: 'Compras', tipo: 'DESPESA' },
        ]);
        transactionRepository.criar.mockResolvedValue({ id: 'tx-1' });
        metaRepository.buscarPorId.mockResolvedValue({
            id: 'meta-1',
            usuarioId: 'u1',
            status: 'ATIVA',
        });
        metaRepository.atualizar.mockResolvedValue({
            id: 'meta-1',
            status: 'CONCLUIDA',
        });
        purchasePlanningRepository.atualizar.mockResolvedValue(
            itemBase({ status: 'COMPRADO', metaId: 'meta-1', transacaoId: 'tx-1' })
        );

        await purchasePlanningService.marcarComprado('u1', 'item-1', {});

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(transactionRepository.criar).toHaveBeenCalledWith(
            expect.objectContaining({
                usuarioId: 'u1',
                categoriaId: 'cat-compras',
                tipo: 'DESPESA',
                valor: 3000,
            }),
            txMock
        );
        expect(metaRepository.atualizar).toHaveBeenCalledWith(
            'meta-1',
            'u1',
            expect.objectContaining({ status: 'CONCLUIDA' }),
            txMock
        );
        expect(purchasePlanningRepository.atualizar).toHaveBeenCalledWith(
            'item-1',
            expect.objectContaining({ status: 'COMPRADO', transacaoId: 'tx-1' }),
            txMock
        );
    });

    it('marca item como comprado sem registrar despesa quando registrarTransacao=false (RN-092 / PULSO-TASK-207)', async () => {
        purchasePlanningRepository.buscarPorId.mockResolvedValue(
            itemBase({ metaId: 'meta-1' })
        );
        metaRepository.buscarPorId.mockResolvedValue({
            id: 'meta-1',
            usuarioId: 'u1',
            status: 'ATIVA',
        });
        metaRepository.atualizar.mockResolvedValue({
            id: 'meta-1',
            status: 'CONCLUIDA',
        });
        purchasePlanningRepository.atualizar.mockResolvedValue(
            itemBase({ status: 'COMPRADO', metaId: 'meta-1', transacaoId: null })
        );

        const resultado = await purchasePlanningService.marcarComprado('u1', 'item-1', {
            registrarTransacao: false,
        });

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(categoryRepository.listarPorUsuario).not.toHaveBeenCalled();
        expect(transactionRepository.criar).not.toHaveBeenCalled();
        expect(metaRepository.atualizar).toHaveBeenCalledWith(
            'meta-1',
            'u1',
            expect.objectContaining({ status: 'CONCLUIDA' }),
            txMock
        );
        expect(purchasePlanningRepository.atualizar).toHaveBeenCalledWith(
            'item-1',
            expect.objectContaining({ status: 'COMPRADO', transacaoId: null }),
            txMock
        );
        expect(resultado.transacaoId).toBeNull();
    });

    describe('vincularMeta (SEC-02 / PULSO-TASK-173)', () => {
        it('responde 404 quando a meta pertence a outro usuário ou não existe', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());
            metaRepository.buscarPorId.mockResolvedValue(null);

            await expect(
                purchasePlanningService.vincularMeta('u1', 'item-1', { metaId: 'meta-outro-user' })
            ).rejects.toMatchObject({
                statusCode: 404,
                message: 'Meta não encontrada',
            });

            expect(metaRepository.buscarPorId).toHaveBeenCalledWith('meta-outro-user', 'u1');
            expect(purchasePlanningRepository.atualizar).not.toHaveBeenCalled();
        });

        it.each(['CONCLUIDA', 'CANCELADA'])(
            'recusa vínculo com meta %s respondendo 400',
            async (status) => {
                purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());
                metaRepository.buscarPorId.mockResolvedValue({
                    id: 'meta-1',
                    usuarioId: 'u1',
                    status,
                });

                await expect(
                    purchasePlanningService.vincularMeta('u1', 'item-1', { metaId: 'meta-1' })
                ).rejects.toMatchObject({
                    statusCode: 400,
                    message: 'Meta indisponível para vínculo',
                });

                expect(purchasePlanningRepository.atualizar).not.toHaveBeenCalled();
            }
        );

        it('vincula meta ATIVA pertencente ao usuário autenticado', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());
            metaRepository.buscarPorId.mockResolvedValue({
                id: 'meta-1',
                usuarioId: 'u1',
                status: 'ATIVA',
            });
            purchasePlanningRepository.atualizar.mockResolvedValue(
                itemBase({
                    metaId: 'meta-1',
                    meta: {
                        id: 'meta-1',
                        nome: 'Reserva Notebook',
                        valorAlvo: 3000,
                        status: 'ATIVA',
                        aportes: [{ valor: 500 }],
                    },
                })
            );

            const resultado = await purchasePlanningService.vincularMeta('u1', 'item-1', {
                metaId: 'meta-1',
            });

            expect(purchasePlanningRepository.atualizar).toHaveBeenCalledWith('item-1', {
                metaId: 'meta-1',
            });
            expect(resultado.meta).toMatchObject({
                id: 'meta-1',
                nome: 'Reserva Notebook',
                status: 'ATIVA',
            });
        });
    });

    describe('listarPainel — comprometimento total de parcelas (RN-091 / PULSO-TASK-206)', () => {
        it('calcula totalImpactoRenda somando as parcelas simuladas em vez de apenas a média', async () => {
            purchasePlanningRepository.listarDesejados.mockResolvedValue([
                itemBase({ id: 'i1', valorEstimado: 9000, parcelas: 12, simularParcelas: true }), // 750/mês = 15%
                itemBase({ id: 'i2', valorEstimado: 9600, parcelas: 12, simularParcelas: true }), // 800/mês = 16%
                itemBase({ id: 'i3', valorEstimado: 5000, parcelas: 10, simularParcelas: false }), // ignorado na simulação
            ]);
            purchasePlanningRepository.listarComprados.mockResolvedValue([]);
            purchasePlanningRepository.contarPorCategoria.mockResolvedValue([]);

            const painel = await purchasePlanningService.listarPainel('u1');

            expect(painel.resumo.mediaImpactoRenda).toBe(15.5);
            expect(painel.resumo.totalImpactoRenda).toBe(31);
        });

        it('calcula fronteira exata de 30% no comprometimento total', async () => {
            purchasePlanningRepository.listarDesejados.mockResolvedValue([
                itemBase({ id: 'i1', valorEstimado: 9000, parcelas: 12, simularParcelas: true }), // 750/mês = 15%
                itemBase({ id: 'i2', valorEstimado: 9000, parcelas: 12, simularParcelas: true }), // 750/mês = 15%
            ]);
            purchasePlanningRepository.listarComprados.mockResolvedValue([]);
            purchasePlanningRepository.contarPorCategoria.mockResolvedValue([]);

            const painel = await purchasePlanningService.listarPainel('u1');

            expect(painel.resumo.totalImpactoRenda).toBe(30);
        });
    });
});
