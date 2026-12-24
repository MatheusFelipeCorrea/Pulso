jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/config/database', () => ({
    transacao: { findMany: jest.fn(), groupBy: jest.fn() },
    categoria: { findMany: jest.fn() },
}));
jest.mock('../../../src/repositories/transactionRepository', () => {
    const actual = jest.requireActual('../../../src/repositories/transactionRepository');
    return { ...actual, listarPorUsuario: jest.fn() };
});
jest.mock('../../../src/repositories/metaRepository');
jest.mock('../../../src/repositories/transportRepository');
jest.mock('../../../src/services/transactionService');
jest.mock('../../../src/services/budgetService');
jest.mock('../../../src/services/transportService');

const prisma = require('../../../src/config/database');
const transactionRepository = require('../../../src/repositories/transactionRepository');
const metaRepository = require('../../../src/repositories/metaRepository');
const transportRepository = require('../../../src/repositories/transportRepository');
const transactionService = require('../../../src/services/transactionService');
const budgetService = require('../../../src/services/budgetService');
const transportService = require('../../../src/services/transportService');
const { calcularSaudeFinanceira, obterDashboard } = require('../../../src/services/dashboardService');

const resumoMes = { receitas: { total: 1000 }, despesas: { total: 500 } };

const itemMetas = (resultado) => resultado.checklist.find((item) => item.id === 'metas');

describe('calcularSaudeFinanceira — metas (PRD-15)', () => {
    it('progresso médio de 25% não dá bônus nem marca o checklist como ok', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes,
            alertasOrcamento: [],
            metasAtivas: [{ progresso: 20 }, { progresso: 30 }],
        });

        expect(resultado.score).toBe(95);
        expect(itemMetas(resultado).ok).toBe(false);
    });

    it('progresso médio de 30% dá bônus e marca o checklist como ok', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes,
            alertasOrcamento: [],
            metasAtivas: [{ progresso: 30 }],
        });

        expect(resultado.score).toBe(100);
        expect(itemMetas(resultado).ok).toBe(true);
    });

    it('sem metas ativas o item fica ok, mas sem bônus', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes,
            alertasOrcamento: [],
            metasAtivas: [],
        });

        expect(resultado.score).toBe(95);
        expect(itemMetas(resultado).ok).toBe(true);
        expect(itemMetas(resultado).texto).toBe('Crie metas para acompanhar objetivos financeiros');
    });
});


describe('obterDashboard — saldo do mês consultado (PRD-08)', () => {
    const tx = (data, tipo, recurso, valor, recursoDestino = null) => ({
        data: new Date(data),
        tipo,
        recurso,
        recursoDestino,
        valor,
    });

    const transacoes = [
        tx('2026-02-10T12:00:00', 'RECEITA', 'DINHEIRO', 3000),
        tx('2026-02-15T12:00:00', 'DESPESA', 'DINHEIRO', 1000),
        tx('2026-03-05T12:00:00', 'RECEITA', 'DINHEIRO', 2000),
        tx('2026-03-06T12:00:00', 'DESPESA', 'DINHEIRO', 500),
        tx('2026-03-07T12:00:00', 'RECEITA', 'VA', 800),
        tx('2026-03-08T12:00:00', 'DESPESA', 'VA', 300),
        tx('2026-03-09T12:00:00', 'RECEITA', 'VT', 200),
        tx('2026-03-10T12:00:00', 'DESPESA', 'VT', 50),
        tx('2026-03-11T12:00:00', 'TRANSFERENCIA', 'DINHEIRO', 100, 'VR'),
    ];

    const intervaloDoWhere = (where) => {
        const partes = where?.AND ?? [where];
        return partes.find((p) => p?.data)?.data ?? null;
    };

    beforeEach(() => {
        jest.clearAllMocks();
        prisma.transacao.findMany.mockImplementation(async ({ where }) => {
            const intervalo = intervaloDoWhere(where);
            if (!intervalo) return transacoes;
            return transacoes.filter((t) => t.data >= intervalo.gte && t.data <= intervalo.lte);
        });
        prisma.transacao.groupBy.mockResolvedValue([]);
        prisma.categoria.findMany.mockResolvedValue([]);
        transactionService.calcularResumo.mockResolvedValue({
            receitas: { total: '0.00' },
            despesas: { total: '0.00' },
            saldo: '0.00',
        });
        transactionRepository.listarPorUsuario.mockResolvedValue({ transacoes: [] });
        metaRepository.listarPorUsuario.mockResolvedValue({ metas: [] });
        budgetService.obterStatusOrcamento.mockResolvedValue({ categorias: [] });
        transportRepository.buscarConfiguracao.mockResolvedValue({ id: 'cfg' });
        transportService.obterSaldoVt.mockResolvedValue({ saldoRestante: '999.00' });
    });

    it('saldo total e recursos refletem só o mês consultado', async () => {
        const resultado = await obterDashboard('u1', { mes: '2026-03' });

        const saldos = Object.fromEntries(resultado.recursos.map((r) => [r.tipo, r.saldo]));
        expect(saldos).toEqual({ DINHEIRO: '1400.00', VA: '500.00', VR: '100.00', VT: '150.00' });
        expect(resultado.saldoTotal.valor).toBe('2150.00');
    });

    it('a soma dos recursos (incluindo VT) bate com o saldo total', async () => {
        const resultado = await obterDashboard('u1', { mes: '2026-03' });

        const soma = resultado.recursos.reduce((acc, r) => acc + Number(r.saldo), 0);
        expect(soma.toFixed(2)).toBe(resultado.saldoTotal.valor);
    });

    it('a variação compara com o saldo do mês anterior', async () => {
        const resultado = await obterDashboard('u1', { mes: '2026-03' });

        // fevereiro: 3000 − 1000 = 2000; março: 2150 → +7,5%
        expect(resultado.saldoTotal.variacao).toEqual({ tipo: 'percentual', valor: 7.5 });
    });

    it('mês sem transações mostra saldo zero', async () => {
        const resultado = await obterDashboard('u1', { mes: '2026-05' });

        expect(resultado.saldoTotal.valor).toBe('0.00');
        expect(resultado.recursos.every((r) => r.saldo === '0.00')).toBe(true);
    });

    it('mantém o acumulado em campos separados', async () => {
        const resultado = await obterDashboard('u1', { mes: '2026-03' });

        // acumulado: DINHEIRO 3400 + VA 500 + VR 100 + VT 150 = 4150
        expect(resultado.saldoAcumulado.valor).toBe('4150.00');
        const vtAcumulado = resultado.recursosAcumulados.find((r) => r.tipo === 'VT');
        expect(vtAcumulado.saldo).toBe('999.00');
    });
});

describe('calcularSaudeFinanceira — faixas e orçamento', () => {
    it('despesas acima das receitas e categorias estouradas derrubam o score para "Atenção"', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes: { receitas: { total: 1000 }, despesas: { total: 1500 } },
            alertasOrcamento: [{ percentualUsado: 120 }, { percentualUsado: 100 }],
            metasAtivas: [],
        });

        expect(resultado.score).toBe(35);
        expect(resultado.label).toBe('Atenção');
        expect(resultado.checklist.find((i) => i.id === 'fluxo').ok).toBe(false);
        expect(resultado.checklist.find((i) => i.id === 'orcamento').texto).toBe(
            '2 categoria(s) acima do limite de orçamento'
        );
        expect(resultado.mensagem).toBe(
            'Há oportunidades para melhorar seu equilíbrio financeiro este mês.'
        );
    });

    it('despesas acima de 70% da renda não ganham o bônus de folga; uma categoria estourada desce para "Bom"', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes: { receitas: { total: 1000 }, despesas: { total: 900 } },
            alertasOrcamento: [],
            metasAtivas: [],
        });

        expect(resultado.score).toBe(85);
        expect(resultado.label).toBe('Excelente');

        const semOrcamentoOk = calcularSaudeFinanceira({
            resumoMes: { receitas: { total: 1000 }, despesas: { total: 900 } },
            alertasOrcamento: [{ percentualUsado: 100 }],
            metasAtivas: [],
        });
        expect(semOrcamentoOk.score).toBe(65);
        expect(semOrcamentoOk.label).toBe('Bom');
    });
});

describe('obterDashboard (PULSO-TASK-227)', () => {
    const USUARIO = 'usuario-1';
    const datasMeta = {
        prazo: new Date('2030-12-31T12:00:00.000Z'),
        criadoEm: new Date('2026-01-10T12:00:00.000Z'),
        atualizadoEm: new Date('2026-02-10T12:00:00.000Z'),
    };

    const transacoesSaldo = [
        { tipo: 'RECEITA', recurso: 'DINHEIRO', recursoDestino: null, valor: '3000' },
        { tipo: 'DESPESA', recurso: 'DINHEIRO', recursoDestino: null, valor: '1200' },
        { tipo: 'RECEITA', recurso: 'VR', recursoDestino: null, valor: '600' },
        { tipo: 'RECEITA', recurso: 'VT', recursoDestino: null, valor: '200' },
        { tipo: 'TRANSFERENCIA', recurso: 'DINHEIRO', recursoDestino: 'POUPANCA', valor: '300' },
    ];

    beforeEach(() => {
        jest.clearAllMocks();
        transactionService.calcularResumo.mockImplementation(async (_usuarioId, { periodo }) =>
            periodo === '2026-03'
                ? { receitas: { total: '3000.00' }, despesas: { total: '1200.00' }, saldo: '1800.00' }
                : { receitas: { total: '1000.00' }, despesas: { total: '900.00' }, saldo: '100.00' }
        );
        prisma.transacao.findMany.mockImplementation(async ({ select }) =>
            select.data
                ? [
                      { data: new Date('2026-03-02T12:00:00.000Z'), tipo: 'RECEITA', valor: '3000' },
                      { data: new Date('2026-03-02T15:00:00.000Z'), tipo: 'DESPESA', valor: '100.10' },
                      { data: new Date('2026-03-02T18:00:00.000Z'), tipo: 'DESPESA', valor: '0.20' },
                      { data: new Date('2026-03-05T12:00:00.000Z'), tipo: 'DESPESA', valor: '1099.70' },
                  ]
                : transacoesSaldo
        );
        prisma.transacao.groupBy.mockResolvedValue([
            { categoriaId: 'cat-mercado', _sum: { valor: '300' } },
            { categoriaId: 'cat-moradia', _sum: { valor: '900' } },
            { categoriaId: 'cat-apagada', _sum: { valor: null } },
        ]);
        prisma.categoria.findMany.mockResolvedValue([
            { id: 'cat-mercado', nome: 'Mercado', icone: 'ShoppingCart', cor: '#10B981' },
            { id: 'cat-moradia', nome: 'Moradia', icone: 'House', cor: '#3B82F6' },
        ]);
        transactionRepository.listarPorUsuario.mockResolvedValue({
            transacoes: [
                {
                    id: 'tx-1',
                    tipo: 'DESPESA',
                    recurso: 'DINHEIRO',
                    valor: '1200',
                    descricao: 'Aluguel',
                    data: new Date('2026-03-05T12:00:00.000Z'),
                    recorrente: false,
                    regraRecorrencia: null,
                    paiId: null,
                    tags: [],
                },
            ],
        });
        metaRepository.listarPorUsuario.mockResolvedValue({
            metas: [
                {
                    id: 'meta-1',
                    nome: 'Reserva',
                    valorAlvo: '1000',
                    valorAtual: '400',
                    tipo: 'LONGO_PRAZO',
                    status: 'ATIVA',
                    aportes: [],
                    ...datasMeta,
                },
            ],
        });
        budgetService.obterStatusOrcamento.mockResolvedValue({
            categorias: [
                { categoriaId: 'cat-mercado', categoriaNome: 'Mercado', limiteValor: '300', gastoValor: '255', restanteValor: '45', percentualUsado: 85, status: 'ATENCAO' },
                { categoriaId: 'cat-lazer', categoriaNome: 'Lazer', limiteValor: '500', gastoValor: '100', restanteValor: '400', percentualUsado: 20, status: 'OK' },
            ],
        });
        transportRepository.buscarConfiguracao.mockResolvedValue(null);
    });

    it('monta o payload completo do mês informado (contrato)', async () => {
        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

        expect(Object.keys(dashboard).sort()).toEqual(
            [
                'mes',
                'saldoTotal',
                'resumoMes',
                'recursos',
                'receitasDespesas',
                'gastosPorCategoria',
                'ultimasTransacoes',
                'alertasOrcamento',
                'metasAtivas',
                'saudeFinanceira',
                'saldoAcumulado',
                'recursosAcumulados',
            ].sort()
        );
        expect(dashboard.mes).toBe('2026-03');
        expect(dashboard.saldoTotal.valor).toMatch(/^-?\d+\.\d{2}$/);
        expect(dashboard.saldoTotal.variacao).toHaveProperty('tipo');
        expect(dashboard.recursos.map((r) => r.tipo)).toEqual(['DINHEIRO', 'VA', 'VR', 'VT']);
        expect(dashboard.receitasDespesas).toMatchObject({
            receitasTotal: '3000.00',
            despesasTotal: '1200.00',
        });
        expect(dashboard.ultimasTransacoes).toEqual([
            expect.objectContaining({ id: 'tx-1', valor: '1200.00', data: '2026-03-05T12:00:00.000Z' }),
        ]);
        expect(dashboard.metasAtivas).toEqual([
            expect.objectContaining({ id: 'meta-1', percentual: '40.0', progresso: 40 }),
        ]);
        expect(dashboard.saudeFinanceira).toEqual(
            expect.objectContaining({ score: expect.any(Number), label: expect.any(String) })
        );
    });

    it('consulta o mês informado e o mês anterior (histórico)', async () => {
        await obterDashboard(USUARIO, { mes: '2026-03' });

        const periodos = transactionService.calcularResumo.mock.calls.map(([, filtros]) => filtros.periodo);
        expect(periodos).toEqual(['2026-03', '2026-02']);
        expect(transactionRepository.listarPorUsuario).toHaveBeenCalledWith(
            USUARIO,
            { periodo: '2026-03' },
            { pagina: 1, limite: 25 }
        );
        expect(metaRepository.listarPorUsuario).toHaveBeenCalledWith(
            USUARIO,
            { status: 'ATIVA' },
            { pagina: 1, limite: 4 }
        );
        expect(budgetService.obterStatusOrcamento).toHaveBeenCalledWith(USUARIO, { mes: '2026-03' });
    });

    it('rejeita mês em formato inválido com 400 antes de consultar o banco', async () => {
        await expect(obterDashboard(USUARIO, { mes: '03-2026' })).rejects.toMatchObject({
            statusCode: 400,
            message: 'Formato de mês inválido. Use YYYY-MM',
        });
        expect(prisma.transacao.findMany).not.toHaveBeenCalled();
    });

    it('agrupa a série por dia e arredonda receitas e despesas', async () => {
        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

        expect(dashboard.receitasDespesas.serie).toEqual([
            { dia: '2026-03-02', receitas: 3000, despesas: 100.3 },
            { dia: '2026-03-05', receitas: 0, despesas: 1099.7 },
        ]);
    });

    it('ordena gastos por categoria com percentual e usa "Outros" para categoria ausente', async () => {
        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

        expect(dashboard.gastosPorCategoria).toEqual([
            { categoriaId: 'cat-moradia', nome: 'Moradia', icone: 'House', cor: '#3B82F6', total: 900, percentual: 75 },
            { categoriaId: 'cat-mercado', nome: 'Mercado', icone: 'ShoppingCart', cor: '#10B981', total: 300, percentual: 25 },
            { categoriaId: 'cat-apagada', nome: 'Outros', icone: 'Tag', cor: '#7C3AED', total: 0, percentual: 0 },
        ]);
    });

    it('sem despesas categorizadas não consulta categorias', async () => {
        prisma.transacao.groupBy.mockResolvedValue([]);

        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

        expect(dashboard.gastosPorCategoria).toEqual([]);
        expect(prisma.categoria.findMany).not.toHaveBeenCalled();
    });

    it('exclui o ajuste de saldo da importação da série e dos gastos por categoria', async () => {
        await obterDashboard(USUARIO, { mes: '2026-03' });

        const whereSerie = prisma.transacao.findMany.mock.calls.find(([args]) => args.select.data)[0].where;
        const whereCategorias = prisma.transacao.groupBy.mock.calls[0][0].where;
        for (const where of [whereSerie, whereCategorias]) {
            expect(where.AND).toContainEqual(transactionRepository.whereExcluiAjusteSaldoImportacao);
        }
    });

    it('calcula saldos por recurso e a sugestão diária de VR', async () => {
        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });
        const porTipo = Object.fromEntries(dashboard.recursos.map((r) => [r.tipo, r]));

        expect(porTipo.DINHEIRO.saldo).toBe('1500.00');
        expect(porTipo.VR.saldo).toBe('600.00');
        expect(porTipo.VR.sugestaoDiaria).toMatch(/^\d+\.\d{2}$/);
        expect(porTipo.VA.sugestaoDiaria).toBeNull();
        expect(porTipo.VT.saldo).toBe('200.00');
        expect(transportService.obterSaldoVt).not.toHaveBeenCalled();
    });

    it('usa o saldo de VT do módulo de transporte no acumulado quando configurado', async () => {
        transportRepository.buscarConfiguracao.mockResolvedValue({ id: 'cfg-1' });
        transportService.obterSaldoVt.mockResolvedValue({ saldoRestante: '42.50' });

        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

        expect(dashboard.recursosAcumulados.find((r) => r.tipo === 'VT').saldo).toBe('42.50');
        expect(dashboard.recursos.find((r) => r.tipo === 'VT').saldo).toBe('200.00');
        expect(transportService.obterSaldoVt).toHaveBeenCalledWith(USUARIO, expect.anything());
    });

    it('mantém o VT derivado das transações quando o transporte falha', async () => {
        transportRepository.buscarConfiguracao.mockResolvedValue({ id: 'cfg-1' });
        transportService.obterSaldoVt.mockRejectedValue(new Error('indisponível'));

        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

        expect(dashboard.recursosAcumulados.find((r) => r.tipo === 'VT').saldo).toBe('200.00');
    });

    it('lista como alerta só as categorias com 80% ou mais do limite usado', async () => {
        const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

        expect(dashboard.alertasOrcamento).toEqual([
            expect.objectContaining({
                categoriaId: 'cat-mercado',
                limiteValor: 300,
                gastoValor: 255,
                restanteValor: 45,
                percentualUsado: 85,
                status: 'ATENCAO',
            }),
        ]);
    });

    describe('fuso do app com servidor em UTC (PULSO-TASK-235, BUG-21)', () => {
        const tzOriginal = process.env.TZ;

        beforeEach(() => {
            process.env.TZ = 'UTC';
            // 31/03 23:30 em SP = 01/04 02:30 UTC → ainda é março
            jest.useFakeTimers().setSystemTime(new Date('2026-04-01T02:30:00.000Z'));
        });

        afterEach(() => {
            process.env.TZ = tzOriginal;
            jest.useRealTimers();
        });

        it('sem ?mes= usa março (mês corrente em SP) em resumo, orçamento e VT', async () => {
            transportRepository.buscarConfiguracao.mockResolvedValue({ id: 'cfg-1' });
            transportService.obterSaldoVt.mockResolvedValue({ saldoRestante: '10.00' });

            const dashboard = await obterDashboard(USUARIO, {});

            expect(dashboard.mes).toBe('2026-03');
            const periodos = transactionService.calcularResumo.mock.calls.map(([, f]) => f.periodo);
            expect(periodos).toEqual(['2026-03', '2026-02']);
            expect(budgetService.obterStatusOrcamento).toHaveBeenCalledWith(USUARIO, { mes: '2026-03' });
            expect(transportService.obterSaldoVt).toHaveBeenCalledWith(USUARIO, '2026-03');
        });

        it('série e gastos por categoria usam os limites do mês em SP', async () => {
            await obterDashboard(USUARIO, { mes: '2026-03' });

            const whereSerie = prisma.transacao.findMany.mock.calls.find(([args]) => args.select.data)[0].where;
            expect(whereSerie.AND[0].data).toEqual({
                gte: new Date('2026-03-01T03:00:00.000Z'),
                lte: new Date('2026-04-01T02:59:59.999Z'),
            });
            expect(prisma.transacao.groupBy.mock.calls[0][0].where.AND[0].data).toEqual(whereSerie.AND[0].data);
        });

        it('série agrupa a transação de 31/03 23:30 (SP) no dia 31, não em 01/04', async () => {
            prisma.transacao.findMany.mockImplementation(async ({ select }) =>
                select.data
                    ? [{ data: new Date('2026-04-01T02:30:00.000Z'), tipo: 'DESPESA', valor: '50' }]
                    : transacoesSaldo
            );

            const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

            expect(dashboard.receitasDespesas.serie).toEqual([
                { dia: '2026-03-31', receitas: 0, despesas: 50 },
            ]);
        });

        it('sugestão diária de VR divide pelos dias úteis restantes a partir de hoje em SP', async () => {
            const dashboard = await obterDashboard(USUARIO, { mes: '2026-03' });

            // VR do mês = 600; resta 1 dia útil (terça 31/03)
            expect(dashboard.recursos.find((r) => r.tipo === 'VR').sugestaoDiaria).toBe('600.00');
        });
    });

    it('todas as consultas são filtradas pelo usuário autenticado (isolamento)', async () => {
        await obterDashboard(USUARIO, { mes: '2026-03' });

        for (const [args] of prisma.transacao.findMany.mock.calls) {
            expect(JSON.stringify(args.where)).toContain(`"usuarioId":"${USUARIO}"`);
        }
        expect(JSON.stringify(prisma.transacao.groupBy.mock.calls[0][0].where)).toContain(
            `"usuarioId":"${USUARIO}"`
        );
        for (const mock of [
            transactionService.calcularResumo,
            transactionRepository.listarPorUsuario,
            metaRepository.listarPorUsuario,
            budgetService.obterStatusOrcamento,
            transportRepository.buscarConfiguracao,
        ]) {
            for (const call of mock.mock.calls) {
                expect(call[0]).toBe(USUARIO);
            }
        }
    });
});
