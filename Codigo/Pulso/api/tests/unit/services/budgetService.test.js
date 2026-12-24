jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/config/database', () => ({
    configuracaoUsuario: { findUnique: jest.fn() },
    categoria: { findMany: jest.fn() },
    $transaction: jest.fn(),
}));
jest.mock('../../../src/repositories/budgetRepository');
jest.mock('../../../src/repositories/categoryRepository');
jest.mock('../../../src/services/notificationService', () => ({
    verificarNotificacaoDuplicada: jest.fn(),
    criarNotificacao: jest.fn(),
}));

const prisma = require('../../../src/config/database');
const budgetRepository = require('../../../src/repositories/budgetRepository');
const categoryRepository = require('../../../src/repositories/categoryRepository');
const notificationService = require('../../../src/services/notificationService');
const budgetService = require('../../../src/services/budgetService');

const tx = { orcamento: {} };

describe('budgetService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        prisma.$transaction.mockImplementation((fn) => fn(tx));
    });

    it('lista orçamentos mapeados', async () => {
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
            {
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 100,
                categoria: { nome: 'Mercado', icone: 'Cart', cor: '#000' },
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            },
        ]);

        const result = await budgetService.listarOrcamentos('u1', { mes: '2026-02' });
        expect(result[0]).toEqual(
            expect.objectContaining({
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 100,
            })
        );
    });

    it('obtém status do orçamento com totais', async () => {
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
            {
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 100,
                categoria: { nome: 'Mercado', icone: 'Cart', cor: '#000' },
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            },
        ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 85 });
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ rendaMensalPlanejada: 5000 });
        categoryRepository.listarPorUsuario.mockResolvedValue([
            { id: 'c1', nome: 'Mercado', icone: 'Cart', cor: '#000' },
            { id: 'c2', nome: 'Lazer', icone: 'Smile', cor: '#111' },
        ]);

        const result = await budgetService.obterStatusOrcamento('u1', { mes: '2026-02' });
        expect(result.resumo).toEqual(
            expect.objectContaining({
                orcamentoTotal: 100,
                gastoTotal: 85,
                percentualUsado: 85,
            })
        );
        expect(result.categoriasSemOrcamento).toEqual([
            { id: 'c2', nome: 'Lazer', icone: 'Smile', cor: '#111' },
        ]);
    });

    it('sinaliza orçamento acima da renda planejada (RN-059)', async () => {
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
            {
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 6000,
                categoria: { nome: 'Mercado', icone: 'Cart', cor: '#000' },
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            },
        ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 0 });
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ rendaMensalPlanejada: 5000 });
        categoryRepository.listarPorUsuario.mockResolvedValue([
            { id: 'c1', nome: 'Mercado', icone: 'Cart', cor: '#000' },
        ]);

        const result = await budgetService.obterStatusOrcamento('u1', { mes: '2026-02' });
        expect(result.resumo.orcamentoExcedeRenda).toBe(true);
    });

    it('não sinaliza excedente quando renda planejada é zero', async () => {
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
            {
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 6000,
                categoria: { nome: 'Mercado', icone: 'Cart', cor: '#000' },
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            },
        ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 0 });
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ rendaMensalPlanejada: 0 });
        categoryRepository.listarPorUsuario.mockResolvedValue([
            { id: 'c1', nome: 'Mercado', icone: 'Cart', cor: '#000' },
        ]);

        const result = await budgetService.obterStatusOrcamento('u1', { mes: '2026-02' });
        expect(result.resumo.orcamentoExcedeRenda).toBe(false);
    });

    it('repassa rolloverAtivo e valorRollover no status do orçamento', async () => {
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
            {
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 300,
                rolloverAtivo: true,
                valorRollover: 200,
                categoria: { nome: 'Mercado', icone: 'Cart', cor: '#000' },
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            },
        ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 100 });
        prisma.configuracaoUsuario.findUnique.mockResolvedValue(null);
        categoryRepository.listarPorUsuario.mockResolvedValue([]);

        const result = await budgetService.obterStatusOrcamento('u1', { mes: '2026-02' });

        expect(result.categorias[0]).toEqual(
            expect.objectContaining({ rolloverAtivo: true, valorRollover: 200 })
        );
    });

    it('salva vazio removendo orçamentos fora da lista', async () => {
        budgetRepository.deletarForaDaLista.mockResolvedValue(undefined);

        const result = await budgetService.salvarOrcamentos('u1', {
            mesReferencia: '2026-02-01',
            limites: [],
        });

        expect(budgetRepository.deletarForaDaLista).toHaveBeenCalled();
        expect(result.orcamentos).toEqual([]);
    });

    it('rejeita salvar quando categoria não pertence ao usuário', async () => {
        prisma.categoria.findMany.mockResolvedValue([{ id: 'c1' }]);

        await expect(
            budgetService.salvarOrcamentos('u1', {
                mesReferencia: '2026-02-01',
                limites: [
                    { categoriaId: 'c1', limiteValor: 100 },
                    { categoriaId: 'c2', limiteValor: 200 },
                ],
            })
        ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('rejeita cópia quando destino já possui orçamento', async () => {
        budgetRepository.contarPorUsuarioEMes.mockResolvedValueOnce(1);

        await expect(
            budgetService.copiarOrcamento('u1', { mesOrigem: '2026-01-01', mesDestino: '2026-02-01' })
        ).rejects.toMatchObject({ statusCode: 409 });
    });

    it('verifica limites e cria notificações', async () => {
        budgetRepository.buscarUsuariosComOrcamentoNoMes.mockResolvedValue(['u1']);
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
            {
                categoriaId: 'c1',
                limiteValor: 100,
                categoria: { nome: 'Mercado', icone: 'Cart', cor: '#111' },
            },
            {
                categoriaId: 'c2',
                limiteValor: 100,
                categoria: { nome: 'Lazer', icone: 'Smile', cor: '#222' },
            },
        ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 100, c2: 80 });
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ rendaMensalPlanejada: 5000 });
        categoryRepository.listarPorUsuario.mockResolvedValue([]);
        notificationService.verificarNotificacaoDuplicada.mockResolvedValue(false);
        notificationService.criarNotificacao.mockResolvedValue({ id: 'n1' });

        const result = await budgetService.verificarLimitesENotificar();
        expect(result).toEqual({ criadas: 2, usuariosVerificados: 1 });
    });

    it('salva orçamentos válidos e remove fora da lista', async () => {
        prisma.categoria.findMany.mockResolvedValue([{ id: 'c1' }, { id: 'c2' }]);
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([]);
        budgetRepository.upsert
            .mockResolvedValueOnce({
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 100,
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            })
            .mockResolvedValueOnce({
                id: 'o2',
                categoriaId: 'c2',
                limiteValor: 200,
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            });
        budgetRepository.deletarForaDaLista.mockResolvedValue(undefined);

        const result = await budgetService.salvarOrcamentos('u1', {
            mesReferencia: '2026-02-01',
            limites: [
                { categoriaId: 'c1', limiteValor: 100 },
                { categoriaId: 'c2', limiteValor: 200 },
            ],
        });

        expect(result.orcamentos).toHaveLength(2);
        expect(budgetRepository.upsert).toHaveBeenCalledWith(
            expect.objectContaining({ categoriaId: 'c1', limiteValor: 100, rolloverAtivo: false, valorRollover: 0 }),
            tx
        );
        expect(budgetRepository.deletarForaDaLista).toHaveBeenCalledWith(
            'u1',
            expect.any(Date),
            ['c1', 'c2'],
            tx
        );
    });

    it('infla o limite com a sobra do mês anterior ao criar categoria nova com rollover ativo', async () => {
        prisma.categoria.findMany.mockResolvedValue([{ id: 'c1' }]);
        budgetRepository.buscarPorUsuarioEMes
            .mockResolvedValueOnce([]) // mês atual: categoria ainda não tem orçamento
            .mockResolvedValueOnce([
                { categoriaId: 'c1', limiteValor: 500, rolloverAtivo: true },
            ]); // mês anterior
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 300 });
        budgetRepository.upsert.mockResolvedValueOnce({
            id: 'o1',
            categoriaId: 'c1',
            limiteValor: 300,
            mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
        });
        budgetRepository.deletarForaDaLista.mockResolvedValue(undefined);

        await budgetService.salvarOrcamentos('u1', {
            mesReferencia: '2026-02-01',
            limites: [{ categoriaId: 'c1', limiteValor: 100, rolloverAtivo: true }],
        });

        expect(budgetRepository.upsert).toHaveBeenCalledWith(
            expect.objectContaining({
                categoriaId: 'c1',
                limiteValor: 300,
                rolloverAtivo: true,
                valorRollover: 200,
            }),
            tx
        );
    });

    it('não infla o limite quando o mês anterior não tinha rollover ativo', async () => {
        prisma.categoria.findMany.mockResolvedValue([{ id: 'c1' }]);
        budgetRepository.buscarPorUsuarioEMes
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([
                { categoriaId: 'c1', limiteValor: 500, rolloverAtivo: false },
            ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 300 });
        budgetRepository.upsert.mockResolvedValueOnce({
            id: 'o1',
            categoriaId: 'c1',
            limiteValor: 100,
            mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
        });
        budgetRepository.deletarForaDaLista.mockResolvedValue(undefined);

        await budgetService.salvarOrcamentos('u1', {
            mesReferencia: '2026-02-01',
            limites: [{ categoriaId: 'c1', limiteValor: 100, rolloverAtivo: true }],
        });

        expect(budgetRepository.upsert).toHaveBeenCalledWith(
            expect.objectContaining({ limiteValor: 100, valorRollover: 0 }),
            tx
        );
    });

    it('não infla o limite quando o mês anterior estourou (sobra negativa)', async () => {
        prisma.categoria.findMany.mockResolvedValue([{ id: 'c1' }]);
        budgetRepository.buscarPorUsuarioEMes
            .mockResolvedValueOnce([])
            .mockResolvedValueOnce([
                { categoriaId: 'c1', limiteValor: 500, rolloverAtivo: true },
            ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 600 });
        budgetRepository.upsert.mockResolvedValueOnce({
            id: 'o1',
            categoriaId: 'c1',
            limiteValor: 100,
            mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
        });
        budgetRepository.deletarForaDaLista.mockResolvedValue(undefined);

        await budgetService.salvarOrcamentos('u1', {
            mesReferencia: '2026-02-01',
            limites: [{ categoriaId: 'c1', limiteValor: 100, rolloverAtivo: true }],
        });

        expect(budgetRepository.upsert).toHaveBeenCalledWith(
            expect.objectContaining({ limiteValor: 100, valorRollover: 0 }),
            tx
        );
    });

    it('não recalcula o rollover ao editar um mês que já possui orçamento', async () => {
        prisma.categoria.findMany.mockResolvedValue([{ id: 'c1' }]);
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValueOnce([
            { categoriaId: 'c1', limiteValor: 300, rolloverAtivo: true, valorRollover: 200 },
        ]);
        budgetRepository.upsert.mockResolvedValueOnce({
            id: 'o1',
            categoriaId: 'c1',
            limiteValor: 350,
            mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
        });
        budgetRepository.deletarForaDaLista.mockResolvedValue(undefined);

        await budgetService.salvarOrcamentos('u1', {
            mesReferencia: '2026-02-01',
            limites: [{ categoriaId: 'c1', limiteValor: 350, rolloverAtivo: true }],
        });

        expect(budgetRepository.calcularGastosPorCategoria).not.toHaveBeenCalled();
        expect(budgetRepository.upsert).toHaveBeenCalledWith(
            expect.objectContaining({ limiteValor: 350, rolloverAtivo: true, valorRollover: 0 }),
            tx
        );
    });

    it('grava upserts e remoção na mesma transação e propaga falha no meio (BUG-15b)', async () => {
        prisma.categoria.findMany.mockResolvedValue([{ id: 'c1' }, { id: 'c2' }]);
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([]);
        budgetRepository.upsert
            .mockResolvedValueOnce({
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 100,
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            })
            .mockRejectedValueOnce(new Error('falha no banco'));

        await expect(
            budgetService.salvarOrcamentos('u1', {
                mesReferencia: '2026-02-01',
                limites: [
                    { categoriaId: 'c1', limiteValor: 100 },
                    { categoriaId: 'c2', limiteValor: 200 },
                ],
            })
        ).rejects.toThrow('falha no banco');

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(budgetRepository.upsert).toHaveBeenCalledTimes(2);
        budgetRepository.upsert.mock.calls.forEach(([, client]) => expect(client).toBe(tx));
        expect(budgetRepository.deletarForaDaLista).not.toHaveBeenCalled();
    });

    it('remove orçamento existente', async () => {
        budgetRepository.buscarPorId.mockResolvedValue({ id: 'o1' });
        budgetRepository.deletar.mockResolvedValue(undefined);

        await budgetService.removerOrcamento('u1', 'o1');
        expect(budgetRepository.deletar).toHaveBeenCalledWith('o1');
    });

    it('rejeita remover orçamento inexistente', async () => {
        budgetRepository.buscarPorId.mockResolvedValue(null);

        await expect(budgetService.removerOrcamento('u1', 'o404')).rejects.toMatchObject({
            statusCode: 404,
        });
    });

    it('copia orçamento quando origem possui limites e destino está vazio', async () => {
        budgetRepository.contarPorUsuarioEMes
            .mockResolvedValueOnce(0)
            .mockResolvedValueOnce(2);
        budgetRepository.copiarParaMes.mockResolvedValue([
            {
                id: 'o1',
                categoriaId: 'c1',
                limiteValor: 100,
                mesReferencia: new Date('2026-02-01T00:00:00.000Z'),
            },
        ]);

        const result = await budgetService.copiarOrcamento('u1', {
            mesOrigem: '2026-01-01',
            mesDestino: '2026-02-01',
        });

        expect(result.quantidadeCopiada).toBe(1);
    });

    it('rejeita cópia quando origem não possui orçamento', async () => {
        budgetRepository.contarPorUsuarioEMes.mockResolvedValueOnce(0).mockResolvedValueOnce(0);

        await expect(
            budgetService.copiarOrcamento('u1', { mesOrigem: '2026-01-01', mesDestino: '2026-02-01' })
        ).rejects.toMatchObject({ statusCode: 404 });
    });

    describe('fronteira dos alertas (BUG-20)', () => {
        const prepararGasto = (gasto) => {
            budgetRepository.contarPorUsuarioEMes.mockResolvedValue(1);
            budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
                {
                    categoriaId: 'c1',
                    limiteValor: 2500,
                    categoria: { nome: 'Mercado', icone: 'Cart', cor: '#111' },
                },
            ]);
            budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: gasto });
            prisma.configuracaoUsuario.findUnique.mockResolvedValue(null);
            categoryRepository.listarPorUsuario.mockResolvedValue([]);
            notificationService.verificarNotificacaoDuplicada.mockResolvedValue(false);
            notificationService.criarNotificacao.mockResolvedValue({ id: 'n1' });
        };
        const mes = new Date('2026-02-01T00:00:00.000Z');

        it('79,96% não dispara o alerta de 80%', async () => {
            prepararGasto(1999);

            const result = await budgetService.verificarLimitesUsuarioENotificar('u1', mes);

            expect(result.criadas).toBe(0);
            expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
        });

        it('80% exatos disparam o alerta de 80% com mensagem própria', async () => {
            prepararGasto(2000);

            const result = await budgetService.verificarLimitesUsuarioENotificar('u1', mes);

            expect(result.criadas).toBe(1);
            const [, payload] = notificationService.criarNotificacao.mock.calls[0];
            expect(payload.tipo).toBe('ALERTA_ORCAMENTO');
            expect(payload.mensagem).toContain('Restam');
        });

        it('99,98% ainda é alerta de 80%, não estouro', async () => {
            prepararGasto(2499.5);

            await budgetService.verificarLimitesUsuarioENotificar('u1', mes);

            const [, payload] = notificationService.criarNotificacao.mock.calls[0];
            expect(payload.tipo).toBe('ALERTA_ORCAMENTO');
        });

        it('estouro usa mensagem diferente da do alerta de 80%', async () => {
            prepararGasto(2600);

            await budgetService.verificarLimitesUsuarioENotificar('u1', mes);

            const [, payload] = notificationService.criarNotificacao.mock.calls[0];
            expect(payload.tipo).toBe('ORCAMENTO_ESTOURADO');
            expect(payload.mensagem).toContain('ultrapassou');
            expect(payload.mensagem).not.toContain('Restam');
        });
    });

    it('não cria notificação duplicada ao verificar limites', async () => {
        budgetRepository.buscarUsuariosComOrcamentoNoMes.mockResolvedValue(['u1']);
        budgetRepository.buscarPorUsuarioEMes.mockResolvedValue([
            {
                categoriaId: 'c1',
                limiteValor: 100,
                categoria: { nome: 'Mercado', icone: 'Cart', cor: '#111' },
            },
        ]);
        budgetRepository.calcularGastosPorCategoria.mockResolvedValue({ c1: 85 });
        prisma.configuracaoUsuario.findUnique.mockResolvedValue(null);
        categoryRepository.listarPorUsuario.mockResolvedValue([]);
        notificationService.verificarNotificacaoDuplicada.mockResolvedValue({ id: 'dup' });

        const result = await budgetService.verificarLimitesENotificar();
        expect(result.criadas).toBe(0);
        expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
    });
});
