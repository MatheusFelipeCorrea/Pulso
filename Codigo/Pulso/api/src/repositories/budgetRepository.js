const prisma = require('../config/database');
const { intervaloDoMesNoFuso } = require('../utils/monthUtils');
const { calcularValorRollover } = require('../utils/budgetRolloverUtils');

const includeCategoria = { categoria: true };

const buscarPorUsuarioEMes = async (usuarioId, mesReferencia) =>
    prisma.orcamento.findMany({
        where: { usuarioId, mesReferencia },
        include: includeCategoria,
        orderBy: { categoria: { nome: 'asc' } },
    });

const buscarPorId = async (id, usuarioId) =>
    prisma.orcamento.findFirst({
        where: { id, usuarioId },
        include: includeCategoria,
    });

const contarPorUsuarioEMes = async (usuarioId, mesReferencia) =>
    prisma.orcamento.count({
        where: { usuarioId, mesReferencia },
    });

// `client` permite rodar dentro de prisma.$transaction (BUG-15b, PULSO-TASK-204).
const upsert = async (
    { usuarioId, categoriaId, mesReferencia, limiteValor, rolloverAtivo = false, valorRollover = 0 },
    client = prisma
) =>
    client.orcamento.upsert({
        where: {
            usuarioId_categoriaId_mesReferencia: {
                usuarioId,
                categoriaId,
                mesReferencia,
            },
        },
        create: {
            usuarioId,
            categoriaId,
            mesReferencia,
            limiteValor,
            rolloverAtivo,
            valorRollover,
        },
        update: { limiteValor, rolloverAtivo },
        include: includeCategoria,
    });

const criar = async ({ usuarioId, categoriaId, mesReferencia, limiteValor }) =>
    prisma.orcamento.create({
        data: { usuarioId, categoriaId, mesReferencia, limiteValor, rolloverAtivo: false, valorRollover: 0 },
        include: includeCategoria,
    });

const deletarForaDaLista = async (usuarioId, mesReferencia, categoriaIds, client = prisma) => {
    const where = {
        usuarioId,
        mesReferencia,
    };
    if (categoriaIds.length > 0) {
        where.categoriaId = { notIn: categoriaIds };
    }
    return client.orcamento.deleteMany({ where });
};

const deletar = async (id) => prisma.orcamento.delete({ where: { id } });

const buscarUsuariosComOrcamentoNoMes = async (mesReferencia) => {
    const rows = await prisma.orcamento.findMany({
        where: { mesReferencia },
        select: { usuarioId: true },
        distinct: ['usuarioId'],
    });
    return rows.map((row) => row.usuarioId);
};

const calcularGastosPorCategoria = async (usuarioId, mesReferencia) => {
    // PULSO-TASK-235 (BUG-21): gasto do mês no fuso do app; `mesReferencia` gravado não muda.
    // const { inicio, fim } = intervaloDoMes(mesReferencia);
    const { inicio, fim } = intervaloDoMesNoFuso(mesReferencia);

    const agregados = await prisma.transacao.groupBy({
        by: ['categoriaId'],
        where: {
            usuarioId,
            tipo: 'DESPESA',
            data: { gte: inicio, lte: fim },
        },
        _sum: { valor: true },
    });

    return agregados.reduce((acc, row) => {
        acc[row.categoriaId] = Number(row._sum.valor ?? 0);
        return acc;
    }, {});
};

const copiarParaMes = async (usuarioId, mesOrigem, mesDestino) => {
    const origem = await buscarPorUsuarioEMes(usuarioId, mesOrigem);
    const gastosOrigem = await calcularGastosPorCategoria(usuarioId, mesOrigem);

    // PULSO-TASK-236: os upserts rodavam fora de transação; uma falha no meio deixava o mês
    // de destino copiado pela metade.
    // const criados = [];
    // for (const item of origem) { ... const orcamento = await upsert({ ... }); criados.push(orcamento); }
    // return criados;
    return prisma.$transaction(async (tx) => {
        const criados = [];
        for (const item of origem) {
            const valorRollover = calcularValorRollover(item, gastosOrigem[item.categoriaId]);
            const orcamento = await upsert(
                {
                    usuarioId,
                    categoriaId: item.categoriaId,
                    mesReferencia: mesDestino,
                    limiteValor: Number(item.limiteValor) + valorRollover,
                    rolloverAtivo: item.rolloverAtivo,
                    valorRollover,
                },
                tx
            );
            criados.push(orcamento);
        }
        return criados;
    });
};

module.exports = {
    buscarPorUsuarioEMes,
    buscarPorId,
    contarPorUsuarioEMes,
    upsert,
    criar,
    deletarForaDaLista,
    deletar,
    buscarUsuariosComOrcamentoNoMes,
    calcularGastosPorCategoria,
    copiarParaMes,
};
