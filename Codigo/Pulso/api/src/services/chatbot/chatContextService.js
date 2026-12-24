const prisma = require('../../config/database');
const { todayInTimezone, formatDateOnly } = require('../../utils/dateTimezone');
const { carregarDados, agregarContexto } = require('../insights/insightContextService');

/**
 * Dossiê do chat (PULSO-TASK-269): tudo sai do `usuarioId` do token e nada mais. A IA só enxerga
 * este objeto; ele nunca leva e-mail, ids de outros usuários, grupos, tokens ou ids de qualquer
 * registro. Nomes de categorias e metas são dados (podem ter texto estranho): o prompt avisa.
 */

const LIMITE_ULTIMAS = 15;
const LIMITE_CATEGORIAS = 8;

const round2 = (n) => Math.round(Number(n) * 100) / 100;

const montarContexto = async (usuarioId, { hoje = todayInTimezone() } = {}) => {
    const mes = hoje.slice(0, 7);
    const [dados, ultimas, categoriasDoUsuario] = await Promise.all([
        carregarDados(usuarioId, mes, { hoje }),
        prisma.transacao.findMany({
            where: { usuarioId },
            orderBy: [{ data: 'desc' }, { criadoEm: 'desc' }],
            take: LIMITE_ULTIMAS,
            select: { data: true, tipo: true, valor: true, descricao: true, recurso: true, categoria: { select: { nome: true } } },
        }),
        prisma.categoria.findMany({ where: { usuarioId }, select: { nome: true, tipo: true }, orderBy: { nome: 'asc' } }),
    ]);
    const base = agregarContexto(dados);

    return {
        hoje,
        mes,
        mesAtual: base.mesAtual,
        diasNoMes: base.diasNoMes,
        diasDecorridos: base.diasDecorridos,
        temDados: base.temDados,
        resumo: base.resumo,
        serie: base.serie,
        categorias: base.categorias.map((c) => ({
            nome: c.nome,
            atual: c.atual,
            mesAnterior: c.mesAnterior,
            mediaAnteriores: c.mediaAnteriores,
        })),
        orcamento: base.orcamento.map(({ categoria, limite, gasto, percentualUsado }) => ({ categoria, limite, gasto, percentualUsado })),
        metas: base.metas.map((m) => ({
            nome: m.nome,
            valorAlvo: m.valorAlvo,
            valorAtual: m.valorAtual,
            percentual: m.percentual,
            prazo: m.prazo,
        })),
        recursos: { saldos: base.recursos.saldos, gastoNoMes: base.recursos.gastoNoMes },
        saldoAcumulado: base.saldoAcumulado,
        perfil: base.perfil,
        ultimasTransacoes: ultimas.map((t) => ({
            data: formatDateOnly(t.data),
            tipo: t.tipo,
            valor: round2(t.valor),
            descricao: (t.descricao ?? '').slice(0, 60),
            categoria: t.categoria?.nome ?? null,
            recurso: t.recurso,
        })),
        categoriasDoUsuario: {
            despesa: categoriasDoUsuario.filter((c) => c.tipo === 'DESPESA').map((c) => c.nome).slice(0, 40),
            receita: categoriasDoUsuario.filter((c) => c.tipo === 'RECEITA').map((c) => c.nome).slice(0, 40),
        },
    };
};

module.exports = { montarContexto, LIMITE_ULTIMAS, LIMITE_CATEGORIAS };
