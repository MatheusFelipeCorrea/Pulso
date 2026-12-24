jest.mock('../../../src/config/database', () => ({
    transacao: { findMany: jest.fn(), groupBy: jest.fn(), count: jest.fn() },
    categoria: { findMany: jest.fn() },
}));
jest.mock('../../../src/repositories/categoryRepository', () => ({ buscarPorId: jest.fn() }));

const prisma = require('../../../src/config/database');
const categoryRepository = require('../../../src/repositories/categoryRepository');
const {
    obterResumo,
    obterAnaliseCategoria,
    listarTransacoesExportacao,
} = require('../../../src/services/reportService');
const { AJUSTE_SALDO_IMPORTACAO_DESCRICAO } = require('../../../src/utils/importBeneficioUtils');

const USUARIO = 'usuario-1';
const ALIMENTACAO = { id: 'cat-ali', nome: 'Alimentação', cor: '#EC4899', icone: 'Utensils' };
const MORADIA = { id: 'cat-mor', nome: 'Moradia', cor: '#8B5CF6', icone: 'House' };

let seq = 0;
const tx = (dia, tipo, valor, extra = {}) => ({
    id: `tx-${++seq}`,
    tipo,
    valor: String(valor),
    data: new Date(`${dia}T15:00:00Z`),
    recurso: 'DINHEIRO',
    descricao: `Transação ${seq}`,
    categoriaId: tipo === 'DESPESA' ? ALIMENTACAO.id : null,
    ...extra,
});

const movimentacoes = () => [
    // Novembro/2026 (período anterior)
    tx('2026-11-05', 'RECEITA', 5000),
    tx('2026-11-10', 'DESPESA', 300),
    tx('2026-11-12', 'DESPESA', 1200, { categoriaId: MORADIA.id }),
    // Dezembro/2026 (período atual)
    tx('2026-12-05', 'RECEITA', 5500),
    tx('2026-12-05', 'DESPESA', 1200, { categoriaId: MORADIA.id, descricao: 'Aluguel' }),
    tx('2026-12-05', 'DESPESA', 256, { recurso: 'VR' }),
    tx('2026-12-18', 'DESPESA', 480, { recurso: 'VA' }),
    tx('2026-12-20', 'DESPESA', 64, { recurso: 'VT', categoriaId: null }),
    tx('2026-12-01', 'RECEITA', 1000, { descricao: AJUSTE_SALDO_IMPORTACAO_DESCRICAO }),
];

describe('reportService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        seq = 0;
        jest.useFakeTimers().setSystemTime(new Date('2027-01-15T15:00:00Z'));
        prisma.transacao.findMany.mockResolvedValue(movimentacoes());
        prisma.transacao.groupBy.mockResolvedValue([
            { tipo: 'RECEITA', _sum: { valor: '2000' } },
            { tipo: 'DESPESA', _sum: { valor: '500' } },
        ]);
        prisma.categoria.findMany.mockResolvedValue([ALIMENTACAO, MORADIA]);
    });

    afterEach(() => jest.useRealTimers());

    describe('obterResumo', () => {
        it('busca só dados do usuário e da janela do gráfico + período anterior', async () => {
            await obterResumo(USUARIO, { mes: '2026-12' });
            const { where } = prisma.transacao.findMany.mock.calls[0][0];
            expect(where.usuarioId).toBe(USUARIO);
            expect(where.tipo).toEqual({ in: ['RECEITA', 'DESPESA'] });
            expect(where.data.gte.toISOString()).toBe('2026-07-01T03:00:00.000Z');
            expect(prisma.categoria.findMany.mock.calls[0][0].where.usuarioId).toBe(USUARIO);
        });

        it('compara receitas, despesas e saldo com o mês anterior (sem o ajuste de importação)', async () => {
            const { comparativo } = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(comparativo.receitas).toEqual({ atual: '5500.00', anterior: '5000.00', variacaoPercentual: 10 });
            expect(comparativo.despesas).toEqual({ atual: '2000.00', anterior: '1500.00', variacaoPercentual: 33.33 });
            expect(comparativo.saldo).toEqual({
                atual: '3500.00',
                anterior: '3500.00',
                variacaoValor: '0.00',
                variacaoPercentual: 0,
            });
        });

        it('série mensal cobre 6 meses e o saldo acumulado inclui o saldo inicial e o ajuste', async () => {
            const { serieMensal } = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(serieMensal.map((m) => m.mes)).toEqual([
                '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12',
            ]);
            expect(serieMensal[0]).toEqual({
                mes: '2026-07', receitas: '0.00', despesas: '0.00', saldo: '0.00', saldoAcumulado: '1500.00',
            });
            expect(serieMensal[4].saldoAcumulado).toBe('5000.00');
            expect(serieMensal[5]).toMatchObject({ receitas: '5500.00', despesas: '2000.00', saldo: '3500.00' });
            expect(serieMensal[5].saldoAcumulado).toBe('9500.00');
        });

        it('gastos por recurso trazem os 5 recursos e percentuais somando 100', async () => {
            const { gastosPorRecurso } = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(gastosPorRecurso.map((r) => r.recurso)).toEqual(['DINHEIRO', 'VA', 'VR', 'VT', 'POUPANCA']);
            expect(gastosPorRecurso.find((r) => r.recurso === 'POUPANCA')).toEqual({
                recurso: 'POUPANCA', valor: '0.00', percentual: 0,
            });
            const soma = gastosPorRecurso.reduce((acc, r) => acc + r.percentual, 0);
            expect(Math.round(soma * 100) / 100).toBe(100);
        });

        it('maiores gastos vêm ordenados por valor, com categoria', async () => {
            const { maioresGastos } = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(maioresGastos.map((g) => g.valor)).toEqual(['1200.00', '480.00', '256.00', '64.00']);
            expect(maioresGastos[0]).toMatchObject({
                descricao: 'Aluguel', data: '2026-12-05', categoria: MORADIA,
            });
            expect(maioresGastos[3].categoria).toBeNull();
        });

        it('métricas: média diária, dia mais caro e categoria que mais cresceu', async () => {
            const { metricas } = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(metricas.mediaDiaria).toBe('64.52');
            expect(metricas.diaMaisCaro).toEqual({ data: '2026-12-05', total: '1456.00' });
            expect(metricas.categoriaQueMaisCresceu).toEqual({
                categoria: ALIMENTACAO,
                atual: '736.00',
                anterior: '300.00',
                variacaoValor: '436.00',
                variacaoPercentual: 145.33,
            });
        });

        it('categorias disponíveis ordenadas pelo total no gráfico', async () => {
            const { categoriasDisponiveis } = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(categoriasDisponiveis).toEqual([
                { ...MORADIA, total: '2400.00' },
                { ...ALIMENTACAO, total: '1036.00' },
            ]);
        });

        it('período sem movimentação devolve zeros e nulos amigáveis', async () => {
            prisma.transacao.findMany.mockResolvedValue([]);
            prisma.transacao.groupBy.mockResolvedValue([]);
            const resumo = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(resumo.comparativo.receitas.variacaoPercentual).toBeNull();
            expect(resumo.maioresGastos).toEqual([]);
            expect(resumo.metricas).toEqual({
                mediaDiaria: '0.00', diaMaisCaro: null, categoriaQueMaisCresceu: null,
            });
            expect(resumo.gastosPorRecurso.every((r) => r.percentual === 0)).toBe(true);
            expect(prisma.categoria.findMany).not.toHaveBeenCalled();
        });

        it('mês em andamento divide a média pelos dias até hoje', async () => {
            jest.setSystemTime(new Date('2026-12-10T15:00:00Z'));
            const { metricas } = await obterResumo(USUARIO, { mes: '2026-12' });
            expect(metricas.mediaDiaria).toBe('200.00');
        });
    });

    describe('obterAnaliseCategoria', () => {
        it('categoria de outro usuário responde 404', async () => {
            categoryRepository.buscarPorId.mockResolvedValue(null);
            await expect(obterAnaliseCategoria(USUARIO, 'cat-x', { mes: '2026-12' })).rejects.toMatchObject({
                statusCode: 404,
            });
            expect(categoryRepository.buscarPorId).toHaveBeenCalledWith('cat-x', USUARIO);
        });

        it('monta a série mensal da categoria e a variação contra o período anterior', async () => {
            categoryRepository.buscarPorId.mockResolvedValue(ALIMENTACAO);
            const analise = await obterAnaliseCategoria(USUARIO, ALIMENTACAO.id, { mes: '2026-12' });
            expect(analise.categoria).toEqual(ALIMENTACAO);
            expect(analise.serie).toHaveLength(6);
            expect(analise.serie[4]).toEqual({ mes: '2026-11', valor: '300.00' });
            expect(analise.serie[5]).toEqual({ mes: '2026-12', valor: '736.00' });
            expect(analise).toMatchObject({
                total: '1036.00',
                mediaMensal: '172.67',
                atual: '736.00',
                anterior: '300.00',
                variacaoPercentual: 145.33,
            });
        });
    });

    describe('listarTransacoesExportacao', () => {
        it('acima do limite responde 422 sem buscar as transações', async () => {
            prisma.transacao.count.mockResolvedValue(10001);
            await expect(listarTransacoesExportacao(USUARIO, { mes: '2026-12' })).rejects.toMatchObject({
                statusCode: 422,
            });
            expect(prisma.transacao.findMany).not.toHaveBeenCalled();
        });

        it('devolve as transações do período formatadas para exportação', async () => {
            prisma.transacao.count.mockResolvedValue(1);
            prisma.transacao.findMany.mockResolvedValue([
                {
                    ...tx('2026-12-05', 'DESPESA', 49.9, { descricao: 'Mercado' }),
                    recursoDestino: null,
                    categoria: ALIMENTACAO,
                    tags: [{ tag: { nome: 'casa' } }],
                },
            ]);
            const { total, transacoes, periodo } = await listarTransacoesExportacao(USUARIO, { mes: '2026-12' });
            expect(total).toBe(1);
            expect(periodo.rotulo).toBe('Dezembro/2026');
            expect(transacoes[0]).toEqual({
                id: expect.any(String),
                data: '2026-12-05',
                descricao: 'Mercado',
                tipo: 'DESPESA',
                valor: '49.90',
                recurso: 'DINHEIRO',
                recursoDestino: null,
                categoria: ALIMENTACAO,
                tags: ['casa'],
            });
            expect(prisma.transacao.findMany.mock.calls[0][0].where.AND[0].usuarioId).toBe(USUARIO);
        });

        it('mantém transações sem descrição (só o ajuste de importação fica de fora) e ordena de forma estável', async () => {
            prisma.transacao.count.mockResolvedValue(0);
            prisma.transacao.findMany.mockResolvedValue([]);
            await listarTransacoesExportacao(USUARIO, { mes: '2026-12' });

            const { where, orderBy } = prisma.transacao.findMany.mock.calls[0][0];
            // `NOT descricao = X` no SQL descartaria também `descricao IS NULL`.
            expect(where.AND[1]).toEqual({
                OR: [{ descricao: null }, { descricao: { not: AJUSTE_SALDO_IMPORTACAO_DESCRICAO } }],
            });
            expect(orderBy).toEqual([{ data: 'asc' }, { criadoEm: 'asc' }, { id: 'asc' }]);
        });
    });
});
