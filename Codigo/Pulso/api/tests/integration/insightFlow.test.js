jest.mock('../../src/config/database', () => ({
    transacao: { findMany: jest.fn() },
    categoria: { findMany: jest.fn() },
    configuracaoUsuario: { findUnique: jest.fn() },
    aporteMeta: { findMany: jest.fn() },
    insightMensal: { findUnique: jest.fn(), upsert: jest.fn() },
    insightAcao: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn(), updateMany: jest.fn(), deleteMany: jest.fn() },
}));
jest.mock('../../src/services/ai/aiProviderRouter', () => ({ gerar: jest.fn() }));
jest.mock('../../src/repositories/metaRepository', () => ({ listarPorUsuario: jest.fn() }));
jest.mock('../../src/services/budgetService', () => ({ obterStatusOrcamento: jest.fn(), adicionarOrcamento: jest.fn() }));
jest.mock('../../src/services/metaService', () => ({ criarMeta: jest.fn() }));
jest.mock('../../src/services/reminderService', () => ({ criarLembrete: jest.fn() }));

const prisma = require('../../src/config/database');
const aiProviderRouter = require('../../src/services/ai/aiProviderRouter');
const metaRepository = require('../../src/repositories/metaRepository');
const budgetService = require('../../src/services/budgetService');
const metaService = require('../../src/services/metaService');
const { obterPainel, regenerarPainel } = require('../../src/services/insights/insightPanelService');
const { aplicarSugestao, dispensarSugestao } = require('../../src/services/insights/insightActionService');
const { carregarDados } = require('../../src/services/insights/insightContextService');
const chatContextService = require('../../src/services/chatbot/chatContextService');
const { montarAlertas } = require('../../src/services/insights/insightAnalysis');
const { detectarAssinaturas, detectarAnomalias } = require('../../src/services/insights/insightExtras');
const { HOJE, MES, CATEGORIAS, tx, transacoesPadrao, contextoPadrao } = require('../helpers/insightFixtures');

const usuarioDe = (where) => where.usuarioId ?? where.AND?.find((c) => c.usuarioId)?.usuarioId;

describe('Fluxo de Insights com serviços reais (DEV-3-01)', () => {
    let orcamentos;
    let acoes;
    let painelGuardado;

    beforeEach(() => {
        jest.useFakeTimers({ now: new Date(`${HOJE}T15:00:00.000Z`), doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
        orcamentos = [];
        acoes = new Map();
        painelGuardado = null;

        const porUsuario = { u1: transacoesPadrao(), u2: [tx(`${MES}-02`, 'DESPESA', 77, 'Segredo do outro')] };
        prisma.transacao.findMany.mockImplementation(async ({ where }) => porUsuario[usuarioDe(where)] ?? []);
        prisma.categoria.findMany.mockResolvedValue(CATEGORIAS);
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ modoUso: 'CLT', rendaMensalPlanejada: '5000', valorVa: '0', valorVr: '0' });
        prisma.aporteMeta.findMany.mockResolvedValue([]);
        metaRepository.listarPorUsuario.mockResolvedValue({ metas: [], total: 0 });
        aiProviderRouter.gerar.mockRejectedValue(new Error('sem IA'));

        prisma.insightMensal.findUnique.mockImplementation(async () => painelGuardado);
        prisma.insightMensal.upsert.mockImplementation(async ({ create }) => {
            painelGuardado = { ...create, payload: JSON.parse(JSON.stringify(create.payload)), atualizadoEm: new Date() };
            return painelGuardado;
        });
        prisma.insightAcao.findMany.mockImplementation(async () => [...acoes.values()]);
        prisma.insightAcao.findUnique.mockImplementation(async ({ where }) => acoes.get(where.usuarioId_mesReferencia_chave.chave) ?? null);
        prisma.insightAcao.create.mockImplementation(async ({ data }) => {
            if (acoes.has(data.chave)) throw Object.assign(new Error('dup'), { code: 'P2002' });
            acoes.set(data.chave, { referenciaId: null, criadoEm: new Date(), ...data });
        });
        prisma.insightAcao.updateMany.mockImplementation(async ({ where, data }) => {
            const linha = acoes.get(where.chave);
            if (!linha || linha.status !== where.status) return { count: 0 };
            acoes.set(where.chave, { ...linha, ...data });
            return { count: 1 };
        });
        prisma.insightAcao.deleteMany.mockImplementation(async ({ where }) => ({ count: acoes.delete(where.chave) ? 1 : 0 }));

        budgetService.obterStatusOrcamento.mockImplementation(async () => ({ categorias: orcamentos }));
        budgetService.adicionarOrcamento.mockImplementation(async (_, dados) => {
            orcamentos.push({ ...dados, categoriaNome: 'Alimentação', gastoValor: 0, percentualUsado: 0 });
        });
        metaService.criarMeta.mockResolvedValue({ id: 'meta-nova' });
    });

    afterEach(() => jest.useRealTimers());

    it('aplica exatamente o limite exibido no painel', async () => {
        const painel = await obterPainel('u1', MES);
        const sugestao = painel.sugestoes.find((s) => s.chave === 'ORCAMENTO:c-ali');
        await aplicarSugestao('u1', { mes: MES, chave: sugestao.chave });

        expect(budgetService.adicionarOrcamento).toHaveBeenCalledWith('u1', expect.objectContaining({ limiteValor: sugestao.acao.params.limiteValor }));
        const depois = await obterPainel('u1', MES);
        expect(depois.sugestoes.find((s) => s.chave === sugestao.chave).status).toBe('APLICADA');
    });

    it('orçamento criado entre a geração e a aplicação responde 409 (DEV-1-15)', async () => {
        await obterPainel('u1', MES);
        orcamentos.push({ categoriaId: 'c-ali', categoriaNome: 'Alimentação', limiteValor: 900, gastoValor: 0, percentualUsado: 0 });

        await expect(aplicarSugestao('u1', { mes: MES, chave: 'ORCAMENTO:c-ali' })).rejects.toMatchObject({ statusCode: 409 });
        expect(budgetService.adicionarOrcamento).not.toHaveBeenCalled();
    });

    it('cliques simultâneos criam uma única meta (DEV-1-06)', async () => {
        await obterPainel('u1', MES);
        await Promise.all([aplicarSugestao('u1', { mes: MES, chave: 'META:RESERVA' }), aplicarSugestao('u1', { mes: MES, chave: 'META:RESERVA' })]);
        expect(metaService.criarMeta).toHaveBeenCalledTimes(1);
    });

    it('dica nova depois de regenerar não herda o status de outra (DEV-1-19)', async () => {
        const dica = (titulo) => ({ dados: { dicas: [{ titulo, texto: 'Compare preços antes de comprar.' }] }, provedor: 'g', modelo: 'm' });
        aiProviderRouter.gerar.mockResolvedValueOnce(dica('Primeira dica'));
        const painel = await obterPainel('u1', MES);
        const primeira = painel.sugestoes.find((s) => s.titulo === 'Primeira dica');
        await dispensarSugestao('u1', { mes: MES, chave: primeira.chave });

        aiProviderRouter.gerar.mockResolvedValueOnce(dica('Outra dica'));
        const novo = await regenerarPainel('u1', MES);
        expect(novo.sugestoes.find((s) => s.titulo === 'Outra dica').status).toBe('PENDENTE');
    });

    it('o contexto de um usuário não traz dados de outro (FEAT-112)', async () => {
        const contexto = await chatContextService.montarContexto('u1');
        expect(JSON.stringify(contexto)).not.toMatch(/Segredo do outro/);
        expect(contexto.resumo.receitas).toBe(5000);
        const outro = await chatContextService.montarContexto('u2');
        expect(outro.resumo).toMatchObject({ receitas: 0, despesas: 77 });
        expect(prisma.categoria.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'u1' } }));
        expect(metaRepository.listarPorUsuario).toHaveBeenCalledWith('u1', expect.anything(), expect.anything());
    });

    it('mês fechado limita o saldo ao fim daquele mês (DEV-1-18)', async () => {
        await carregarDados('u1', '2026-11');
        const saldo = prisma.transacao.findMany.mock.calls[1][0].where;
        expect(saldo.data.lte).toBeInstanceOf(Date);
    });

    it('aportes posteriores não entram no ritmo das metas de um mês fechado (DEV-1-18)', async () => {
        await obterPainel('u1', '2026-11');
        const where = prisma.aporteMeta.findMany.mock.calls.at(-1)?.[0]?.where;
        if (where) expect(where.data.lte).toBeInstanceOf(Date);
    });
});

describe('Casos de borda da análise de Insights', () => {
    it('histórico de um mês com gasto estável não infla a variação (DEV-1-16)', () => {
        const contexto = contextoPadrao({
            transacoesPeriodo: [tx('2026-11-10', 'DESPESA', 300, 'Mercado', 'c-ali'), tx('2026-12-10', 'DESPESA', 300, 'Mercado', 'c-ali')],
        });
        expect(contexto.categorias[0]).toMatchObject({ mediaAnteriores: 300, variacaoMedia: 0 });
    });

    it('anomalia fora do top 8 mostra o nome da categoria (DEV-1-17)', () => {
        const categorias = Array.from({ length: 9 }, (_, i) => ({ id: `c${i}`, nome: `Categoria ${i}` }));
        const lista = [];
        for (const mes of ['2026-09', '2026-10', '2026-11']) lista.push(tx(`${mes}-10`, 'DESPESA', 20, 'Pet shop', 'c8'));
        for (let i = 0; i < 8; i += 1) lista.push(tx('2026-12-05', 'DESPESA', 1000, `Loja ${i}`, `c${i}`));
        lista.push(tx('2026-12-06', 'DESPESA', 200, 'Pet shop', 'c8'));
        const contexto = contextoPadrao({ transacoesPeriodo: lista, categorias });

        expect(contexto.categorias.some((c) => c.categoriaId === 'c8')).toBe(false);
        const anomalias = detectarAnomalias(contexto, lista, { itens: [] }, categorias);
        expect(anomalias.find((a) => a.tipo === 'CATEGORIA_ACIMA').categoria).toBe('Categoria 8');
    });

    it('assinatura com três cobranças no mês é descartada e duas são somadas (DEV-1-17)', () => {
        const base = ['2026-09', '2026-10', '2026-11'].map((m) => tx(`${m}-10`, 'DESPESA', 30, 'Streaming'));
        const opcoes = { mes: MES, hoje: HOJE, mesAtual: true };
        const tres = ['01', '02', '03'].map((d) => tx(`${MES}-${d}`, 'DESPESA', 30, 'Streaming'));
        expect(detectarAssinaturas([...base, ...tres], opcoes).itens).toHaveLength(0);
        expect(detectarAssinaturas([...base, ...tres.slice(0, 2)], opcoes).itens[0].valorNoMes).toBe(60);
    });

    it.each([
        [-10, /já está negativo/],
        [0, /zerado/],
        [5, /menos de um dia/],
    ])('alerta de saldo com saldo inicial %d (DEV-1-20)', (saldoInicial, esperado) => {
        const projecoes = { saldoInicial, diasAteNegativo: 0, base: { receitaMedia: 0, despesaMedia: 0 } };
        const alerta = montarAlertas(contextoPadrao(), projecoes).find((a) => a.tipo === 'SALDO_NEGATIVO');
        expect(alerta.texto).toMatch(esperado);
    });
});
