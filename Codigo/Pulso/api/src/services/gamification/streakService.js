const prisma = require('../../config/database');
const moduloService = require('./moduloService');
const { hojeSp, diaAnterior, diaParaDate, dateParaDia } = require('./diaSaoPaulo');

/**
 * Streak como o usuário vê hoje (RN-101): sem atividade ontem nem hoje, vale 0 — sem gravar.
 * "Em risco" = ativo até ontem e ainda sem atividade hoje.
 */
const streakAtual = (sequencia, hoje = hojeSp()) => {
    const ultimo = dateParaDia(sequencia?.ultimoDiaAtivo);
    const ativoHoje = ultimo === hoje;
    const emRisco = ultimo === diaAnterior(hoje);
    return {
        atual: ativoHoje || emRisco ? (sequencia?.sequenciaAtual ?? 0) : 0,
        recorde: sequencia?.maiorSequencia ?? 0,
        ativoHoje,
        emRisco,
    };
};

/**
 * Marca hoje (America/Sao_Paulo) como dia ativo por `origem` (`TRANSACAO` ou `QUIZ`).
 * Mesmo dia = sem mudança; ontem = +1; senão recomeça em 1. Devolve `{ antes, depois }`
 * ou `null` com o módulo desligado.
 */
const registrarDiaAtivo = async (usuarioId) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return null;

    const hoje = hojeSp();
    const sequencia = await prisma.sequencia.upsert({
        where: { usuarioId },
        create: { usuarioId },
        update: {},
    });

    await prisma.diaAtivo.createMany({
        data: [{ usuarioId, dia: diaParaDate(hoje) }],
        skipDuplicates: true,
    });

    const antes = streakAtual(sequencia, hoje).atual;
    const ultimo = dateParaDia(sequencia.ultimoDiaAtivo);
    if (ultimo === hoje) return { antes, depois: antes };

    const depois = ultimo === diaAnterior(hoje) ? sequencia.sequenciaAtual + 1 : 1;
    const hojeDate = diaParaDate(hoje);

    // Condição no WHERE: duas atividades simultâneas no mesmo dia contam uma vez só.
    const { count } = await prisma.sequencia.updateMany({
        where: {
            usuarioId,
            OR: [{ ultimoDiaAtivo: null }, { ultimoDiaAtivo: { not: hojeDate } }],
        },
        data: {
            sequenciaAtual: depois,
            maiorSequencia: Math.max(sequencia.maiorSequencia, depois),
            ultimoDiaAtivo: hojeDate,
            ultimaAtividade: new Date(),
        },
    });

    return count ? { antes, depois } : { antes, depois: antes };
};

/** Dias ativos (`YYYY-MM-DD`, crescente) dos últimos `dias` dias, hoje incluso — calendário de atividade. */
const listarDiasAtivos = async (usuarioId, dias = 35, hoje = hojeSp()) => {
    const desde = new Date(diaParaDate(hoje).getTime() - (dias - 1) * 86400000);
    const registros = await prisma.diaAtivo.findMany({
        where: { usuarioId, dia: { gte: desde } },
        orderBy: { dia: 'asc' },
        select: { dia: true },
    });
    return registros.map((r) => dateParaDia(r.dia));
};

module.exports = {
    streakAtual,
    registrarDiaAtivo,
    listarDiasAtivos,
};
