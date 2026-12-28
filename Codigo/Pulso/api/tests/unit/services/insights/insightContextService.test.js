jest.mock('../../../../src/config/database', () => ({
    transacao: { findMany: jest.fn() },
    categoria: { findMany: jest.fn() },
    configuracaoUsuario: { findUnique: jest.fn() },
}));
jest.mock('../../../../src/services/budgetService', () => ({ obterStatusOrcamento: jest.fn() }));
jest.mock('../../../../src/repositories/metaRepository', () => ({ listarPorUsuario: jest.fn() }));

const prisma = require('../../../../src/config/database');
const budgetService = require('../../../../src/services/budgetService');
const metaRepository = require('../../../../src/repositories/metaRepository');
const { montarContexto, carregarDados, deslocarMes, listaDeMeses } = require('../../../../src/services/insights/insightContextService');
const { HOJE, MES, CATEGORIAS, contextoPadrao, META_VIAGEM, transacoesPadrao, tx } = require('../../../helpers/insightFixtures');

describe('insightContextService', () => {
    describe('agregarContexto', () => {
        it('monta a série de 6 meses, o resumo e os comparativos por categoria', () => {
            const contexto = contextoPadrao();

            expect(contexto.serie.map((m) => m.mes)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
            expect(contexto).toMatchObject({ mes: MES, mesAtual: true, diasNoMes: 31, diasDecorridos: 15, temDados: true });
            expect(contexto.resumo).toMatchObject({ receitas: 5000, despesas: 2314.9 });
            expect(contexto.resumo.mesAnterior).toMatchObject({ receitas: 5000, despesas: 1939.9 });

            const alimentacao = contexto.categorias.find((c) => c.nome === 'Alimentação');
            expect(alimentacao).toMatchObject({ atual: 775, mesAnterior: 400, mediaAnteriores: 400 });
            expect(alimentacao.variacaoMedia).toBeCloseTo(93.75, 2);
        });

        it('lista os estabelecimentos que mais pesaram e os saldos por recurso', () => {
            const contexto = contextoPadrao();

            expect(contexto.estabelecimentos[0]).toMatchObject({ nome: 'Aluguel', vezes: 1, total: 1500 });
            expect(contexto.estabelecimentos.find((e) => e.nome === 'Mercado')).toMatchObject({ vezes: 3, total: 300, media: 100 });
            expect(contexto.recursos.gastoNoMes.DINHEIRO).toBe(2314.9);
            expect(contexto.saldoAcumulado).toBe(18000);
        });

        it('inclui orçamento, metas e perfil sem dados sensíveis', () => {
            const contexto = contextoPadrao({
                orcamento: [{ categoriaId: 'c-laz', categoriaNome: 'Lazer', limiteValor: 200, gastoValor: 190, percentualUsado: 95 }],
                metas: [META_VIAGEM],
                perfil: { modoUso: 'CLT', rendaMensalPlanejada: '5000', valorVa: '600', valorVr: '0' },
            });

            expect(contexto.orcamento[0]).toMatchObject({ categoria: 'Lazer', limite: 200, percentualUsado: 95 });
            expect(contexto.metas[0]).toMatchObject({ id: 'meta-1', nome: 'Viagem', prazo: '2027-12-01', mesesRestantes: 11 });
            expect(contexto.perfil).toEqual({ modoUso: 'CLT', rendaMensalPlanejada: 5000, usaVa: true, usaVr: false });
            expect(JSON.stringify(contexto)).not.toMatch(/email|senha|token/i);
        });

        it('histórico de um mês com gasto estável não infla a média (DEV-1-16)', () => {
            const contexto = contextoPadrao({
                transacoesPeriodo: [tx('2026-11-10', 'DESPESA', 300, 'Mercado', 'c-ali'), tx('2026-12-10', 'DESPESA', 300, 'Mercado', 'c-ali')],
            });
            expect(contexto.categorias[0]).toMatchObject({ mediaAnteriores: 300, variacaoMedia: 0 });
        });

        it('mês fechado considera todos os dias e usuário sem movimento fica sem dados', () => {
            const fechado = contextoPadrao({ mes: '2026-11' });
            expect(fechado).toMatchObject({ mesAtual: false, diasDecorridos: 30 });

            const vazio = contextoPadrao({ transacoesPeriodo: [], perfil: null });
            expect(vazio.temDados).toBe(false);
            expect(vazio.perfil).toEqual({ modoUso: null, rendaMensalPlanejada: null, usaVa: false, usaVr: false });
        });

        it('transações sem categoria entram como "Sem categoria"', () => {
            const sem = [{ ...transacoesPadrao().find((t) => t.descricao === 'Aluguel' && t.data.toISOString().startsWith(MES)), categoriaId: null }];
            const contexto = contextoPadrao({ transacoesPeriodo: sem });

            expect(contexto.categorias[0]).toMatchObject({ categoriaId: null, nome: 'Sem categoria' });
        });
    });

    describe('carregarDados / montarContexto', () => {
        beforeEach(() => {
            prisma.transacao.findMany.mockImplementation(async ({ where }) => (JSON.stringify(where).includes('gte') ? transacoesPadrao() : []));
            prisma.categoria.findMany.mockResolvedValue(CATEGORIAS);
            prisma.configuracaoUsuario.findUnique.mockResolvedValue(null);
            budgetService.obterStatusOrcamento.mockResolvedValue({ categorias: [] });
            metaRepository.listarPorUsuario.mockResolvedValue({ metas: [], total: 0 });
        });

        it('sempre filtra pelo usuário informado', async () => {
            const contexto = await montarContexto('usuario-1', MES, { hoje: HOJE });

            expect(contexto.temDados).toBe(true);
            prisma.transacao.findMany.mock.calls.forEach(([args]) => expect(JSON.stringify(args.where)).toContain('usuario-1'));
            expect(prisma.categoria.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'usuario-1' } }));
            expect(budgetService.obterStatusOrcamento).toHaveBeenCalledWith('usuario-1', { mes: MES });
            expect(metaRepository.listarPorUsuario).toHaveBeenCalledWith('usuario-1', { status: 'ATIVA' }, { pagina: 1, limite: 10 });
        });

        it('mês fechado limita o saldo ao fim daquele mês (DEV-1-18)', async () => {
            await carregarDados('usuario-1', '2026-11', { hoje: HOJE });
            const saldo = prisma.transacao.findMany.mock.calls.find(([args]) => args.where.data?.lte && !args.where.data?.gte);
            expect(saldo[0].where).toMatchObject({ usuarioId: 'usuario-1' });
            expect(saldo[0].where.data.lte).toBeInstanceOf(Date);
        });

        it('orçamento com erro não derruba o contexto', async () => {
            budgetService.obterStatusOrcamento.mockRejectedValue(new Error('falha'));
            const dados = await carregarDados('usuario-1', MES, { hoje: HOJE });

            expect(dados.orcamento).toEqual([]);
        });
    });

    it('calcula deslocamento e lista de meses', () => {
        expect(deslocarMes('2026-01', -1)).toBe('2025-12');
        expect(deslocarMes('2026-11', 3)).toBe('2027-02');
        expect(listaDeMeses('2026-02', 3)).toEqual(['2025-12', '2026-01', '2026-02']);
    });
});
