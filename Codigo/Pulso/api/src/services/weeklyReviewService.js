const prisma = require('../config/database');
const AppError = require('../utils/appError');
const { mapTransacao } = require('./transactionService');
const { mergeWhere, whereExcluiAjusteSaldoImportacao } = require('../repositories/transactionRepository');
const { segundaDaSemana, somarDias } = require('./insights/insightWeeklyService');
const { startOfDayInTimezone, endOfDayInTimezone, todayInTimezone } = require('../utils/dateTimezone');

/**
 * RF-144 — revisão semanal guiada da última semana fechada (segunda a domingo).
 */

const round2 = (n) => Math.round(Number(n) * 100) / 100;

const semanaEmRevisao = (hoje = todayInTimezone()) => {
    const segunda = segundaDaSemana(hoje);
    return { inicio: somarDias(segunda, -7), fim: somarDias(segunda, -1) };
};

const dataDaSemana = (inicio) => new Date(`${inicio}T00:00:00.000Z`);

const buscarTransacoes = (usuarioId, { inicio, fim }) =>
    prisma.transacao.findMany({
        where: mergeWhere(
            { usuarioId, data: { gte: startOfDayInTimezone(inicio), lte: endOfDayInTimezone(fim) } },
            whereExcluiAjusteSaldoImportacao
        ),
        include: { categoria: true, tags: { include: { tag: true } } },
        orderBy: [{ data: 'desc' }, { criadoEm: 'desc' }],
    });

const somar = (transacoes, tipo) =>
    round2(transacoes.filter((t) => t.tipo === tipo).reduce((acc, t) => acc + Number(t.valor), 0));

const topCategorias = (transacoes) => {
    const porCategoria = new Map();
    for (const t of transacoes) {
        if (t.tipo !== 'DESPESA') continue;
        const nome = t.categoria?.nome ?? 'Sem categoria';
        const atual = porCategoria.get(nome) ?? { nome, cor: t.categoria?.cor ?? null, total: 0 };
        atual.total += Number(t.valor);
        porCategoria.set(nome, atual);
    }
    return [...porCategoria.values()]
        .map((c) => ({ ...c, total: round2(c.total) }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 3);
};

const chaveRevisao = (usuarioId, semana) => ({
    usuarioId_semanaInicio: { usuarioId, semanaInicio: dataDaSemana(semana.inicio) },
});

const obterRevisao = async (usuarioId, { hoje } = {}) => {
    const semana = semanaEmRevisao(hoje);
    const anterior = { inicio: somarDias(semana.inicio, -7), fim: somarDias(semana.fim, -7) };
    const [transacoes, transacoesAnteriores, registro] = await Promise.all([
        buscarTransacoes(usuarioId, semana),
        buscarTransacoes(usuarioId, anterior),
        prisma.revisaoSemanal.findUnique({ where: chaveRevisao(usuarioId, semana) }),
    ]);

    const confirmadas = new Set(registro?.transacoesConfirmadas ?? []);
    const receitas = somar(transacoes, 'RECEITA');
    const despesas = somar(transacoes, 'DESPESA');

    return {
        semana,
        resumo: {
            receitas,
            despesas,
            saldo: round2(receitas - despesas),
            despesasSemanaAnterior: somar(transacoesAnteriores, 'DESPESA'),
            topCategorias: topCategorias(transacoes),
        },
        transacoes: transacoes.map((t) => ({ ...mapTransacao(t), confirmada: confirmadas.has(t.id) })),
        total: transacoes.length,
        confirmadas: transacoes.filter((t) => confirmadas.has(t.id)).length,
        concluidaEm: registro?.concluidaEm ?? null,
    };
};

const gravar = async (usuarioId, semana, ids, extra = {}) => {
    const registro = await prisma.revisaoSemanal.upsert({
        where: chaveRevisao(usuarioId, semana),
        create: { usuarioId, semanaInicio: dataDaSemana(semana.inicio), transacoesConfirmadas: ids, ...extra },
        update: { ...extra },
    });
    // `push` é atômico: confirmar duas linhas ao mesmo tempo não perde nenhuma.
    const novos = ids.filter((id) => !registro.transacoesConfirmadas.includes(id));
    if (novos.length) {
        await prisma.revisaoSemanal.update({
            where: chaveRevisao(usuarioId, semana),
            data: { transacoesConfirmadas: { push: novos } },
        });
    }
};

/** A semana vem do cliente para não confirmar outra caso a tela tenha ficado aberta na virada. */
const validarSemana = (inicio, hoje) => {
    const semana = semanaEmRevisao(hoje);
    if (inicio !== semana.inicio) {
        throw new AppError('Uma nova semana começou. Atualize a página.', 409);
    }
    return semana;
};

const confirmar = async (usuarioId, { semanaInicio, transacaoIds }, { hoje } = {}) => {
    const semana = validarSemana(semanaInicio, hoje);
    const daSemana = new Set((await buscarTransacoes(usuarioId, semana)).map((t) => t.id));
    const validos = [...new Set(transacaoIds)].filter((id) => daSemana.has(id));
    if (!validos.length) throw new AppError('Transação não encontrada nesta semana', 404);

    await gravar(usuarioId, semana, validos);
    return obterRevisao(usuarioId, { hoje });
};

const concluir = async (usuarioId, { semanaInicio }, { hoje } = {}) => {
    const semana = validarSemana(semanaInicio, hoje);
    const ids = (await buscarTransacoes(usuarioId, semana)).map((t) => t.id);

    await gravar(usuarioId, semana, ids, { concluidaEm: new Date() });
    return obterRevisao(usuarioId, { hoje });
};

module.exports = { obterRevisao, confirmar, concluir, semanaEmRevisao };
