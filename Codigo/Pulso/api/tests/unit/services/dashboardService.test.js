jest.mock('../../../src/config/database', () => ({
    transacao: { findMany: jest.fn(), groupBy: jest.fn() },
    categoria: { findMany: jest.fn() },
}));
jest.mock('../../../src/repositories/transactionRepository');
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
    const { mergeWhere } = jest.requireActual('../../../src/repositories/transactionRepository');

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
        transactionRepository.mergeWhere.mockImplementation(mergeWhere);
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
