const prisma = require('../../config/database');
const { formatDateOnly, monthRangeInTimezone } = require('../../utils/dateTimezone');
const { AJUSTE_SALDO_IMPORTACAO_DESCRICAO } = require('../../utils/importBeneficioUtils');
const { calcularElo } = require('./eloService');
const { hojeSp, diaParaDate } = require('./diaSaoPaulo');
const { mesAnterior, mesesEntre, diasNoMes } = require('./achievementRules');

const semAjusteImportacao = {
    OR: [{ descricao: null }, { descricao: { not: AJUSTE_SALDO_IMPORTACAO_DESCRICAO } }],
};

const num = (v) => Number(v) || 0;
const arred = (v) => Math.round(v * 100) / 100;

/**
 * Perfil do quiz (PULSO-TASK-261): tags de público e os números do mês anterior usados nos
 * modelos de pergunta (`prisma/seeds/quizTemplates.js`).
 */
const montarPerfil = async (usuarioId, hoje = hojeSp()) => {
    const mesAtual = hoje.slice(0, 7);
    const mesPassado = mesAnterior(mesAtual);
    const [ano, mes] = mesPassado.split('-').map(Number);
    const { inicio, fim } = monthRangeInTimezone(ano, mes);

    const [transacoesMes, totalTransacoes, recorrentes, orcamentos, metas, dividas, viagens, grupos, sequencia, config, aportesRecentes] =
        await Promise.all([
            prisma.transacao.findMany({
                where: { AND: [{ usuarioId, data: { gte: inicio, lte: fim } }, semAjusteImportacao] },
                select: { tipo: true, recurso: true, recursoDestino: true, valor: true, categoriaId: true },
            }),
            prisma.transacao.count({ where: { usuarioId } }),
            prisma.transacao.aggregate({
                where: { usuarioId, tipo: 'DESPESA', recorrente: true, paiId: null },
                _sum: { valor: true },
            }),
            prisma.orcamento.findMany({
                where: { usuarioId, mesReferencia: { in: [diaParaDate(`${mesPassado}-01`), diaParaDate(`${mesAtual}-01`)] } },
                select: { categoriaId: true, mesReferencia: true, limiteValor: true, categoria: { select: { nome: true } } },
            }),
            prisma.meta.findMany({
                where: { usuarioId, status: 'ATIVA' },
                select: { nome: true, valorAlvo: true, valorAtual: true, prazo: true },
                orderBy: { prazo: 'asc' },
            }),
            prisma.divida.findMany({
                where: { usuarioId, direcao: 'EU_DEVO', quitada: false },
                select: { nomePessoa: true, valor: true, pagamentos: { select: { valor: true } } },
            }),
            prisma.viagem.findMany({
                where: { usuarioId, dataPrevista: { gt: new Date() } },
                select: { destino: true, dataPrevista: true, despesas: { select: { valorEstimado: true, moedaValor: true } } },
                orderBy: { dataPrevista: 'asc' },
            }),
            prisma.membroGrupo.count({ where: { usuarioId } }),
            prisma.sequencia.findUnique({ where: { usuarioId }, select: { xp: true } }),
            prisma.configuracaoUsuario.findUnique({ where: { usuarioId }, select: { valorPadraoPassagem: true } }),
            prisma.aporteMeta.count({ where: { meta: { usuarioId }, data: { gte: inicio } } }),
        ]);

    let receitas = 0;
    let despesas = 0;
    let transferiuPoupanca = false;
    const beneficios = { VA: 0, VR: 0, VT: 0 };
    const porCategoria = new Map();
    for (const t of transacoesMes) {
        const valor = num(t.valor);
        if (t.tipo === 'RECEITA') {
            receitas += valor;
            if (t.recurso in beneficios) beneficios[t.recurso] += valor;
        } else if (t.tipo === 'DESPESA') {
            despesas += valor;
            if (t.categoriaId) porCategoria.set(t.categoriaId, (porCategoria.get(t.categoriaId) ?? 0) + valor);
        } else if (t.tipo === 'TRANSFERENCIA' && t.recursoDestino === 'POUPANCA') {
            transferiuPoupanca = true;
        }
    }

    const nomes = porCategoria.size
        ? await prisma.categoria.findMany({ where: { id: { in: [...porCategoria.keys()] } }, select: { id: true, nome: true } })
        : [];
    const nomePorId = new Map(nomes.map((c) => [c.id, c.nome]));
    const categorias = [...porCategoria.entries()]
        .filter(([id, valor]) => nomePorId.has(id) && valor > 0)
        .map(([id, valor]) => ({ nome: nomePorId.get(id), valor: arred(valor) }))
        .sort((a, b) => b.valor - a.valor);

    const orcamentosEstourados = orcamentos
        .filter((o) => formatDateOnly(o.mesReferencia).slice(0, 7) === mesPassado)
        .map((o) => ({ categoria: o.categoria.nome, limite: num(o.limiteValor), gasto: arred(porCategoria.get(o.categoriaId) ?? 0) }))
        .filter((o) => o.limite > 0 && o.gasto > o.limite)
        .sort((a, b) => b.gasto - b.limite - (a.gasto - a.limite));

    const metasAtivas = metas.map((m) => ({
        nome: m.nome,
        alvo: num(m.valorAlvo),
        atual: num(m.valorAtual),
        falta: arred(num(m.valorAlvo) - num(m.valorAtual)),
        meses: Math.max(0, mesesEntre(hoje, formatDateOnly(m.prazo))),
    }));

    const dividasAbertas = dividas
        .map((d) => ({ nome: d.nomePessoa, saldo: arred(num(d.valor) - d.pagamentos.reduce((s, p) => s + num(p.valor), 0)) }))
        .filter((d) => d.saldo > 0);

    const viagensFuturas = viagens.map((v) => ({
        destino: v.destino,
        total: arred(v.despesas.filter((d) => d.moedaValor === 'BRL').reduce((s, d) => s + num(d.valorEstimado), 0)),
        meses: Math.max(0, mesesEntre(hoje, formatDateOnly(v.dataPrevista))),
    }));

    const xp = sequencia?.xp ?? 0;
    const poupa = transferiuPoupanca || aportesRecentes > 0;
    const tags = new Set();
    if (dividasAbertas.length) tags.add('tem_divida');
    if (beneficios.VA > 0 || beneficios.VR > 0) tags.add('usa_va_vr');
    if (beneficios.VT > 0) tags.add('usa_vt');
    if (metasAtivas.length) tags.add('tem_meta');
    if (orcamentosEstourados.length) tags.add('orcamento_estourado');
    if (orcamentos.length) tags.add('tem_orcamento');
    if (viagensFuturas.length) tags.add('viaja');
    if (grupos > 0) tags.add('tem_grupo');
    tags.add(poupa ? 'poupa' : 'sem_reserva');
    if (totalTransacoes < 30 || xp < 200) tags.add('iniciante');

    return {
        tags: [...tags],
        elo: calcularElo(xp).tier,
        mesAnterior: mesPassado,
        diasMesAnterior: diasNoMes(mesPassado),
        receitas: arred(receitas),
        despesas: arred(despesas),
        categorias,
        beneficios: { VA: arred(beneficios.VA), VR: arred(beneficios.VR), VT: arred(beneficios.VT) },
        passagem: num(config?.valorPadraoPassagem),
        recorrentes: arred(num(recorrentes._sum.valor)),
        metas: metasAtivas,
        dividas: dividasAbertas,
        orcamentosEstourados,
        viagens: viagensFuturas,
        grupos,
    };
};

module.exports = {
    montarPerfil,
};
