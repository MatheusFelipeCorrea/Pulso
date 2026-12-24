jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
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
    // PULSO-TASK-228 (TST-03): TECNOLOGIA foi fundida em ELETRONICOS (migration 20260707220214).
    categoria: 'ELETRONICOS',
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

    describe('listarPainel — painel completo (PULSO-TASK-227)', () => {
        it('ordena por prioridade, resume categorias e lista os comprados recentes', async () => {
            purchasePlanningRepository.listarDesejados.mockResolvedValue([
                itemBase({ id: 'baixa', prioridade: 'BAIXA', valorEstimado: 100 }),
                itemBase({ id: 'alta', prioridade: 'ALTA', valorEstimado: 200 }),
                itemBase({ id: 'media', prioridade: 'MEDIA', valorEstimado: 300 }),
            ]);
            purchasePlanningRepository.listarComprados.mockResolvedValue([
                itemBase({
                    id: 'comprado',
                    status: 'COMPRADO',
                    criadoEm: new Date('2026-01-01T12:00:00.000Z'),
                    compradoEm: new Date('2026-01-11T12:00:00.000Z'),
                }),
            ]);
            purchasePlanningRepository.contarPorCategoria.mockResolvedValue([
                { categoria: 'ELETRONICOS', _count: { id: 3 }, _sum: { valorEstimado: 600 } },
            ]);

            const painel = await purchasePlanningService.listarPainel('u1');

            expect(purchasePlanningRepository.listarDesejados).toHaveBeenCalledWith('u1');
            expect(purchasePlanningRepository.listarComprados).toHaveBeenCalledWith('u1', 8);
            expect(painel.itens.map((i) => i.id)).toEqual(['alta', 'media', 'baixa']);
            expect(painel.resumo).toMatchObject({
                totalValor: '600.00',
                totalItens: 3,
                rendaMensal: '5000.00',
                categorias: { ELETRONICOS: { label: 'Eletrônicos', quantidade: 3, total: '600.00' } },
            });
            expect(painel.resumo.dicas).toHaveLength(4);
            expect(painel.comprados).toEqual([
                expect.objectContaining({ id: 'comprado', diasNaLista: 10, categoriaLabel: 'Eletrônicos' }),
            ]);
        });
    });

    describe('criarItem (PULSO-TASK-227)', () => {
        beforeEach(() => {
            purchasePlanningRepository.criar.mockImplementation(async (dados) => ({ id: 'novo', status: 'DESEJADO', ...dados }));
        });

        it('capitaliza o nome, infere a categoria e aplica os padrões', async () => {
            const item = await purchasePlanningService.criarItem('u1', {
                nome: '  notebook gamer ',
                valorEstimado: 4500,
            });

            expect(purchasePlanningRepository.criar).toHaveBeenCalledWith(
                expect.objectContaining({
                    usuarioId: 'u1',
                    nome: 'Notebook gamer',
                    valorEstimado: 4500,
                    prioridade: 'MEDIA',
                    categoria: 'ELETRONICOS',
                    simularParcelas: true,
                    parcelas: 12,
                    metaId: null,
                })
            );
            expect(item).toMatchObject({ nome: 'Notebook gamer', categoriaLabel: 'Eletrônicos' });
        });

        it('limita as parcelas entre 1 e 48', async () => {
            await purchasePlanningService.criarItem('u1', { nome: 'Sofá', valorEstimado: 2000, parcelas: 60 });
            expect(purchasePlanningRepository.criar.mock.calls[0][0].parcelas).toBe(48);
        });

        it.each([
            [{ nome: '   ', valorEstimado: 100 }, 'Nome do item é obrigatório'],
            [{ nome: 'Fone', valorEstimado: 0 }, 'Valor deve ser maior que zero'],
        ])('rejeita payload inválido %#', async (dados, mensagem) => {
            await expect(purchasePlanningService.criarItem('u1', dados)).rejects.toMatchObject({
                statusCode: 400,
                message: mensagem,
            });
            expect(purchasePlanningRepository.criar).not.toHaveBeenCalled();
        });

        it('cria a meta junto quando pedido (vincularMeta + criarMeta)', async () => {
            metaRepository.criar.mockResolvedValue({ id: 'meta-nova' });

            await purchasePlanningService.criarItem('u1', {
                nome: 'Bicicleta',
                valorEstimado: 1500,
                vincularMeta: true,
                criarMeta: { prazo: '2030-01-10' },
            });

            expect(metaRepository.criar).toHaveBeenCalledWith(
                expect.objectContaining({ usuarioId: 'u1', nome: 'Comprar: Bicicleta', valorAlvo: 1500 })
            );
            expect(purchasePlanningRepository.criar).toHaveBeenCalledWith(
                expect.objectContaining({ metaId: 'meta-nova', categoria: 'VEICULO' })
            );
        });
    });

    describe('editarItem, excluirItem e desvincularMeta (PULSO-TASK-227)', () => {
        it('edita só os campos enviados', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());
            purchasePlanningRepository.atualizar.mockResolvedValue(itemBase({ prioridade: 'BAIXA' }));

            const item = await purchasePlanningService.editarItem('u1', 'item-1', { prioridade: 'BAIXA' });

            expect(purchasePlanningRepository.atualizar).toHaveBeenCalledWith('item-1', { prioridade: 'BAIXA' });
            expect(item.prioridade).toBe('BAIXA');
        });

        it('bloqueia edição de item comprado', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase({ status: 'COMPRADO' }));

            await expect(
                purchasePlanningService.editarItem('u1', 'item-1', { nome: 'Outro' })
            ).rejects.toMatchObject({ statusCode: 400, message: 'Itens comprados não podem ser editados' });
            expect(purchasePlanningRepository.atualizar).not.toHaveBeenCalled();
        });

        it('corpo vazio responde 400', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());

            await expect(purchasePlanningService.editarItem('u1', 'item-1', {})).rejects.toMatchObject({
                statusCode: 400,
                message: 'Informe ao menos um campo para atualizar',
            });
        });

        it.each([
            ['editarItem', () => purchasePlanningService.editarItem('u2', 'item-1', { nome: 'X' })],
            ['excluirItem', () => purchasePlanningService.excluirItem('u2', 'item-1')],
            ['desvincularMeta', () => purchasePlanningService.desvincularMeta('u2', 'item-1')],
            ['marcarComprado', () => purchasePlanningService.marcarComprado('u2', 'item-1', {})],
        ])('%s de item de outro usuário responde 404 sem gravar', async (_nome, acao) => {
            purchasePlanningRepository.buscarPorId.mockImplementation(async (id, usuarioId) =>
                usuarioId === 'u1' ? itemBase({ id }) : null
            );

            await expect(acao()).rejects.toMatchObject({ statusCode: 404, message: 'Item não encontrado' });
            expect(purchasePlanningRepository.buscarPorId).toHaveBeenCalledWith('item-1', 'u2');
            expect(purchasePlanningRepository.atualizar).not.toHaveBeenCalled();
            expect(purchasePlanningRepository.excluir).not.toHaveBeenCalled();
        });

        it('exclui item do próprio usuário', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());

            await purchasePlanningService.excluirItem('u1', 'item-1');

            expect(purchasePlanningRepository.excluir).toHaveBeenCalledWith('item-1');
        });

        it('desvincula a meta do item', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase({ metaId: 'meta-1' }));
            purchasePlanningRepository.atualizar.mockResolvedValue(itemBase({ metaId: null }));

            const item = await purchasePlanningService.desvincularMeta('u1', 'item-1');

            expect(purchasePlanningRepository.atualizar).toHaveBeenCalledWith('item-1', { metaId: null });
            expect(item.meta).toBeNull();
        });
    });

    describe('marcarComprado — erros (PULSO-TASK-227)', () => {
        it('recusa item já comprado', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase({ status: 'COMPRADO' }));

            await expect(purchasePlanningService.marcarComprado('u1', 'item-1', {})).rejects.toMatchObject({
                statusCode: 400,
                message: 'Item já foi marcado como comprado',
            });
            expect(prisma.$transaction).not.toHaveBeenCalled();
        });

        it('recusa categoria de receita (ou de outro usuário) para a despesa', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());
            categoryRepository.buscarPorId.mockResolvedValue({ id: 'cat-salario', tipo: 'RECEITA' });

            await expect(
                purchasePlanningService.marcarComprado('u1', 'item-1', { categoriaId: 'cat-salario' })
            ).rejects.toMatchObject({ statusCode: 400, message: 'Categoria inválida para despesa' });
            expect(categoryRepository.buscarPorId).toHaveBeenCalledWith('cat-salario', 'u1');
            expect(prisma.$transaction).not.toHaveBeenCalled();
        });

        it('sem categoria Compras cadastrada responde 404', async () => {
            purchasePlanningRepository.buscarPorId.mockResolvedValue(itemBase());
            categoryRepository.listarPorUsuario.mockResolvedValue([{ id: 'c1', nome: 'Mercado', tipo: 'DESPESA' }]);

            await expect(purchasePlanningService.marcarComprado('u1', 'item-1', {})).rejects.toMatchObject({
                statusCode: 404,
                message: 'Categoria Compras não encontrada',
            });
        });
    });
});
