const prisma = require('../../config/database');
const metaRepository = require('../../repositories/metaRepository');
const budgetService = require('../budgetService');
const { mergeWhere, whereExcluiAjusteSaldoImportacao } = require('../../repositories/transactionRepository');
const { formatDateOnly, todayInTimezone, monthRangeInTimezone } = require('../../utils/dateTimezone');
const { calcularSaldosPorRecurso, saldoTotalDisponivel } = require('../../utils/resourceBalanceUtils');
const { mapMeta } = require('../../utils/metaMapper');
const { deslocarMes, listaDeMeses } = require('./insightDates');

/**
 * Dossiê determinístico do mês (PULSO-TASK-143): só dados do `usuarioId` recebido, em agregados
 * enxutos. É a única fonte de números de Insights e do Chatbot — a IA só narra (RN-181, RN-182).
 */

const MESES_HISTORICO = 6;
const MESES_MEDIA = 3;
const LIMITE_CATEGORIAS = 8;
const LIMITE_ESTABELECIMENTOS = 6;

const round2 = (n) => Math.round(Number(n) * 100) / 100;

const diasNoMes = (mes) => {
    const [ano, m] = mes.split('-').map(Number);
    return new Date(Date.UTC(ano, m, 0)).getUTCDate();
};

const variacao = (atual, anterior) => (anterior > 0 ? round2(((atual - anterior) / anterior) * 100) : null);

const normalizarDescricao = (descricao) =>
    String(descricao ?? '')
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();

/** Agrega as transações já buscadas. Função pura para facilitar os testes. */
const agregarContexto = ({ mes, hoje, transacoesPeriodo, transacoesSaldo, categorias, orcamento, metas, perfil }) => {
    const meses = listaDeMeses(mes, MESES_HISTORICO);
    const porMes = Object.fromEntries(meses.map((m) => [m, { mes: m, receitas: 0, despesas: 0 }]));
    const categoriaPorMes = {};
    const estabelecimentos = {};
    const gastoMesPorRecurso = {};
    const nomeCategoria = Object.fromEntries(categorias.map((c) => [c.id, c.nome]));

    for (const tx of transacoesPeriodo) {
        const chave = formatDateOnly(tx.data).slice(0, 7);
        const linha = porMes[chave];
        if (!linha) continue;
        const valor = Number(tx.valor ?? 0);
        if (tx.tipo === 'RECEITA') linha.receitas += valor;
        if (tx.tipo !== 'DESPESA') continue;
        linha.despesas += valor;

        const categoriaId = tx.categoriaId ?? 'sem-categoria';
        categoriaPorMes[categoriaId] ??= {};
        categoriaPorMes[categoriaId][chave] = (categoriaPorMes[categoriaId][chave] ?? 0) + valor;

        if (chave !== mes) continue;
        gastoMesPorRecurso[tx.recurso] = (gastoMesPorRecurso[tx.recurso] ?? 0) + valor;
        const descricao = normalizarDescricao(tx.descricao);
        if (descricao) {
            estabelecimentos[descricao] ??= { nome: tx.descricao.trim(), vezes: 0, total: 0, categoriaId: tx.categoriaId };
            estabelecimentos[descricao].vezes += 1;
            estabelecimentos[descricao].total += valor;
        }
    }

    const serie = meses.map((m) => ({
        mes: m,
        receitas: round2(porMes[m].receitas),
        despesas: round2(porMes[m].despesas),
        saldo: round2(porMes[m].receitas - porMes[m].despesas),
    }));
    const atual = serie[serie.length - 1];
    const anterior = serie[serie.length - 2];
    const mesesMedia = meses.slice(-1 - MESES_MEDIA, -1);
    // DEV-1-16: a média considera só os meses em que o usuário já tinha movimento.
    const primeiroComMovimento = meses.find((m) => porMes[m].receitas > 0 || porMes[m].despesas > 0);
    const mesesDaMedia = Math.max(mesesMedia.filter((m) => primeiroComMovimento && m >= primeiroComMovimento).length, 1);

    const comparacaoCategorias = Object.entries(categoriaPorMes)
        .map(([categoriaId, valores]) => {
            const valorAtual = round2(valores[mes] ?? 0);
            const valorAnterior = round2(valores[anterior.mes] ?? 0);
            const mediaAnteriores = round2(mesesMedia.reduce((acc, m) => acc + (valores[m] ?? 0), 0) / mesesDaMedia);
            return {
                categoriaId: categoriaId === 'sem-categoria' ? null : categoriaId,
                nome: nomeCategoria[categoriaId] ?? 'Sem categoria',
                atual: valorAtual,
                mesAnterior: valorAnterior,
                mediaAnteriores,
                variacaoMesAnterior: variacao(valorAtual, valorAnterior),
                variacaoMedia: variacao(valorAtual, mediaAnteriores),
                percentualDoMes: atual.despesas > 0 ? round2((valorAtual / atual.despesas) * 100) : 0,
            };
        })
        .filter((c) => c.atual > 0 || c.mediaAnteriores > 0)
        .sort((a, b) => b.atual - a.atual || b.mediaAnteriores - a.mediaAnteriores)
        .slice(0, LIMITE_CATEGORIAS);

    const topEstabelecimentos = Object.values(estabelecimentos)
        .map((e) => ({
            nome: e.nome.slice(0, 60),
            categoria: nomeCategoria[e.categoriaId] ?? null,
            vezes: e.vezes,
            total: round2(e.total),
            media: round2(e.total / e.vezes),
        }))
        .sort((a, b) => b.total - a.total)
        .slice(0, LIMITE_ESTABELECIMENTOS);

    const saldos = calcularSaldosPorRecurso(transacoesSaldo);
    const mesAtual = mes === hoje.slice(0, 7);
    const totalDias = diasNoMes(mes);
    const temDados = serie.some((m) => m.receitas > 0 || m.despesas > 0);

    return {
        mes,
        mesAtual,
        diasNoMes: totalDias,
        diasDecorridos: mesAtual ? Number(hoje.slice(8, 10)) : totalDias,
        temDados,
        resumo: {
            receitas: atual.receitas,
            despesas: atual.despesas,
            saldo: atual.saldo,
            mesAnterior: { receitas: anterior.receitas, despesas: anterior.despesas, saldo: anterior.saldo },
            variacaoDespesas: variacao(atual.despesas, anterior.despesas),
            variacaoReceitas: variacao(atual.receitas, anterior.receitas),
        },
        serie,
        categorias: comparacaoCategorias,
        estabelecimentos: topEstabelecimentos,
        recursos: {
            saldos: Object.fromEntries(Object.entries(saldos).map(([k, v]) => [k, round2(v)])),
            gastoNoMes: Object.fromEntries(Object.entries(gastoMesPorRecurso).map(([k, v]) => [k, round2(v)])),
        },
        saldoAcumulado: round2(saldoTotalDisponivel(saldos)),
        orcamento: orcamento.map((c) => ({
            categoriaId: c.categoriaId ?? null,
            categoria: c.categoriaNome,
            limite: round2(c.limiteValor),
            gasto: round2(c.gastoValor),
            percentualUsado: c.percentualUsado,
        })),
        metas: metas.map((meta) => ({
            id: meta.id,
            nome: meta.nome,
            valorAlvo: Number(meta.valorAlvo),
            valorAtual: Number(meta.valorAtual),
            percentual: Number(meta.percentual),
            prazo: meta.prazo.slice(0, 10),
            mesesRestantes: meta.mesesRestantes,
            valorMensalSugerido: Number(meta.valorMensalSugerido),
            vencida: meta.vencida,
            criadoEm: meta.criadoEm.slice(0, 10),
        })),
        perfil: {
            modoUso: perfil?.modoUso ?? null,
            rendaMensalPlanejada: perfil?.rendaMensalPlanejada != null ? Number(perfil.rendaMensalPlanejada) : null,
            usaVa: Number(perfil?.valorVa ?? 0) > 0,
            usaVr: Number(perfil?.valorVr ?? 0) > 0,
        },
    };
};

/**
 * Busca tudo de que o dossiê precisa, sempre filtrando pelo `usuarioId` — nunca por ids que
 * venham de texto do usuário.
 */
const carregarDados = async (usuarioId, mes, { hoje = todayInTimezone() } = {}) => {
    const meses = listaDeMeses(mes, MESES_HISTORICO);
    const [anoIni, mesIni] = meses[0].split('-').map(Number);
    const [anoFim, mesFim] = mes.split('-').map(Number);
    const inicio = monthRangeInTimezone(anoIni, mesIni).inicio;
    const fim = monthRangeInTimezone(anoFim, mesFim).fim;

    const [transacoesPeriodo, transacoesSaldo, categorias, orcamento, metasRaw, perfil] = await Promise.all([
        prisma.transacao.findMany({
            where: mergeWhere({ usuarioId, data: { gte: inicio, lte: fim } }, whereExcluiAjusteSaldoImportacao),
            select: { data: true, tipo: true, valor: true, recurso: true, categoriaId: true, descricao: true },
        }),
        prisma.transacao.findMany({
            // DEV-1-18: em mês fechado, o saldo é o do fim daquele mês.
            where: mes < hoje.slice(0, 7) ? { usuarioId, data: { lte: fim } } : { usuarioId },
            select: { tipo: true, recurso: true, recursoDestino: true, valor: true },
        }),
        prisma.categoria.findMany({ where: { usuarioId }, select: { id: true, nome: true } }),
        budgetService
            .obterStatusOrcamento(usuarioId, { mes })
            .then((status) => status.categorias ?? [])
            .catch(() => []),
        metaRepository.listarPorUsuario(usuarioId, { status: 'ATIVA' }, { pagina: 1, limite: 10 }),
        prisma.configuracaoUsuario.findUnique({
            where: { usuarioId },
            select: { modoUso: true, rendaMensalPlanejada: true, valorVa: true, valorVr: true },
        }),
    ]);

    return {
        mes,
        hoje,
        transacoesPeriodo,
        transacoesSaldo,
        categorias,
        orcamento,
        metas: metasRaw.metas.map(mapMeta),
        perfil,
    };
};

/** Só o dossiê agregado (Chatbot e Insights). */
const montarContexto = async (usuarioId, mes, opcoes = {}) => agregarContexto(await carregarDados(usuarioId, mes, opcoes));

module.exports = { montarContexto, carregarDados, agregarContexto, deslocarMes, listaDeMeses, MESES_HISTORICO };
