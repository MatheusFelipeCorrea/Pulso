const prisma = require('../config/database');

const includeParticipantes = {
    participantes: { orderBy: { criadoEm: 'asc' } },
};

const criar = async (dados) =>
    prisma.divisao.create({
        data: dados,
        include: includeParticipantes,
    });

const buscarPorId = async (divisaoId, usuarioId) =>
    prisma.divisao.findFirst({
        where: { id: divisaoId, usuarioId },
        include: includeParticipantes,
    });

const listarAtivas = async (usuarioId) =>
    prisma.divisao.findMany({
        where: { usuarioId, status: 'ATIVA' },
        include: includeParticipantes,
        orderBy: { criadoEm: 'desc' },
    });

const listarHistorico = async (usuarioId, { pagina = 1, limite = 10 } = {}) => {
    const pageNum = Math.max(Number(pagina) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limite) || 10, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    const where = { usuarioId, status: 'QUITADA' };

    const [divisoes, total] = await Promise.all([
        prisma.divisao.findMany({
            where,
            include: includeParticipantes,
            orderBy: { quitadaEm: 'desc' },
            skip,
            take: limitNum,
        }),
        prisma.divisao.count({ where }),
    ]);

    return { divisoes, total };
};

const listarAtivasComParticipantes = async (usuarioId) =>
    prisma.divisao.findMany({
        where: { usuarioId, status: 'ATIVA' },
        include: includeParticipantes,
    });

const contarTodasCriadas = async (usuarioId) => prisma.divisao.count({ where: { usuarioId } });

const atualizar = async (divisaoId, usuarioId, dados) =>
    prisma.divisao.update({
        where: { id: divisaoId, usuarioId },
        data: dados,
        include: includeParticipantes,
    });

const substituirParticipantes = async (divisaoId, participantesData) =>
    prisma.$transaction([
        prisma.divisaoParticipante.deleteMany({ where: { divisaoId } }),
        prisma.divisaoParticipante.createMany({
            data: participantesData.map((participante) => ({ ...participante, divisaoId })),
        }),
    ]);

const quitar = async (divisaoId, usuarioId, quitadaEm = new Date()) =>
    prisma.divisao.update({
        where: { id: divisaoId, usuarioId },
        data: { status: 'QUITADA', quitadaEm },
    });

const reabrir = async (divisaoId, usuarioId) =>
    prisma.divisao.update({
        where: { id: divisaoId, usuarioId },
        data: { status: 'ATIVA', quitadaEm: null },
    });

const excluir = async (divisaoId, usuarioId) =>
    prisma.divisao.delete({
        where: { id: divisaoId, usuarioId },
    });

const limiteQuitadasAntigas = (diasLimite) => {
    const limite = new Date();
    limite.setDate(limite.getDate() - diasLimite);
    return limite;
};

const excluirQuitadasAntigas = async (diasLimite = 180, limite = limiteQuitadasAntigas(diasLimite)) => {
    const resultado = await prisma.divisao.deleteMany({
        where: {
            status: 'QUITADA',
            quitadaEm: { lt: limite },
        },
    });

    return resultado.count;
};

/** Lembretes de cobrança vinculados às divisões quitadas que a limpeza de retenção vai excluir. */
const listarLembretesDeQuitadasAntigas = async (diasLimite = 180, limite = limiteQuitadasAntigas(diasLimite)) =>
    prisma.lembrete.findMany({
        where: {
            divisaoParticipantes: {
                some: { divisao: { status: 'QUITADA', quitadaEm: { lt: limite } } },
            },
        },
        select: { id: true, usuarioId: true },
    });

const buscarParticipante = async (participanteId, divisaoId, usuarioId) =>
    prisma.divisaoParticipante.findFirst({
        where: {
            id: participanteId,
            divisaoId,
            divisao: { usuarioId },
        },
    });

const atualizarParticipante = async (participanteId, dados) =>
    prisma.divisaoParticipante.update({
        where: { id: participanteId },
        data: dados,
    });

/**
 * PULSO-TASK-196 (BUG-15e): grava o status do participante e quita/reabre a divisão (RN-085) na mesma
 * transação; uma falha no meio desfaz tudo.
 */
const registrarStatusParticipante = async (divisaoId, usuarioId, participanteId, dados) =>
    prisma.$transaction(async (tx) => {
        await tx.divisaoParticipante.update({ where: { id: participanteId }, data: dados });

        const divisao = await tx.divisao.findFirst({
            where: { id: divisaoId, usuarioId },
            include: includeParticipantes,
        });
        if (!divisao) return null;
        const participantes = divisao.participantes ?? [];
        const todosPagos = participantes.length > 0 && participantes.every((p) => p.status === 'PAGO');

        if (todosPagos && divisao.status !== 'QUITADA') {
            return tx.divisao.update({
                where: { id: divisaoId, usuarioId },
                data: { status: 'QUITADA', quitadaEm: new Date() },
                include: includeParticipantes,
            });
        }
        if (!todosPagos && divisao.status === 'QUITADA') {
            return tx.divisao.update({
                where: { id: divisaoId, usuarioId },
                data: { status: 'ATIVA', quitadaEm: null },
                include: includeParticipantes,
            });
        }
        return divisao;
    });

const vincularLembreteAParticipantes = async (lembreteId, participanteIds) =>
    prisma.lembrete.update({
        where: { id: lembreteId },
        data: {
            divisaoParticipantes: {
                connect: participanteIds.map((id) => ({ id })),
            },
        },
    });

/** Lembretes de cobrança (ainda não pagos) vinculados a algum dos participantes informados. */
const listarLembretesAtivosDeParticipantes = async (participanteIds) =>
    prisma.lembrete.findMany({
        where: {
            pago: false,
            divisaoParticipantes: { some: { id: { in: participanteIds } } },
        },
        include: { divisaoParticipantes: true },
    });

/** Lembretes de cobrança já cancelados (marcados como pagos) vinculados aos participantes, mais recente primeiro. */
const listarLembretesPagosDeParticipantes = async (participanteIds) =>
    prisma.lembrete.findMany({
        where: {
            pago: true,
            divisaoParticipantes: { some: { id: { in: participanteIds } } },
        },
        select: { id: true },
        orderBy: { criadoEm: 'desc' },
    });

/** Todos os lembretes de cobrança (pagos ou não) vinculados a qualquer participante da divisão. */
const listarLembretesDaDivisao = async (divisaoId) =>
    prisma.lembrete.findMany({
        where: { divisaoParticipantes: { some: { divisaoId } } },
        select: { id: true },
    });

module.exports = {
    criar,
    buscarPorId,
    listarAtivas,
    listarHistorico,
    listarAtivasComParticipantes,
    contarTodasCriadas,
    atualizar,
    substituirParticipantes,
    quitar,
    reabrir,
    excluir,
    limiteQuitadasAntigas,
    excluirQuitadasAntigas,
    listarLembretesDeQuitadasAntigas,
    buscarParticipante,
    atualizarParticipante,
    registrarStatusParticipante,
    vincularLembreteAParticipantes,
    listarLembretesAtivosDeParticipantes,
    listarLembretesPagosDeParticipantes,
    listarLembretesDaDivisao,
};
