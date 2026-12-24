const prisma = require('../../config/database');
const notificationService = require('../notificationService');
const moduloService = require('./moduloService');
const { calcularElo, subiuDeElo } = require('./eloService');
const { hojeSp, diaParaDate } = require('./diaSaoPaulo');

/** Tabela de XP do PULSO-EPIC-019 (substitui a RN-105). */
const XP_POR_ACAO = {
    TRANSACAO: 5,
    QUIZ_ACERTO: 5,
    QUIZ_CONCLUIDO: 20,
    QUIZ_PERFEITO: 15,
    META_CONCLUIDA: 100,
};

const LIMITE_TRANSACOES_POR_DIA = 3;

/**
 * Grava o ganho no histórico e soma no total na mesma transação. O mesmo evento
 * (origem + referência) conta uma vez só; com o módulo desligado nada é gravado.
 * Devolve `{ xp, xpTotal, elo }` ou `null` quando não houve ganho. `silencioso` não avisa a
 * subida de elo (a sincronização retroativa manda um resumo só).
 */
const concederXp = async (usuarioId, { origem, xp, referenciaId, descricao, silencioso = false }) => {
    if (!(xp > 0)) return null;
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return null;

    const dia = diaParaDate(hojeSp());

    if (origem === 'TRANSACAO') {
        const hoje = await prisma.eventoXp.count({ where: { usuarioId, origem, dia } });
        if (hoje >= LIMITE_TRANSACOES_POR_DIA) return null;
    }

    let sequencia;
    try {
        [, sequencia] = await prisma.$transaction([
            prisma.eventoXp.create({
                data: {
                    usuarioId,
                    origem,
                    xp,
                    referenciaId: String(referenciaId),
                    descricao: String(descricao).slice(0, 160),
                    dia,
                },
            }),
            prisma.sequencia.upsert({
                where: { usuarioId },
                create: { usuarioId, xp },
                update: { xp: { increment: xp } },
                select: { xp: true },
            }),
        ]);
    } catch (error) {
        if (error?.code === 'P2002') return null;
        throw error;
    }

    const xpTotal = sequencia.xp;
    const elo = calcularElo(xpTotal);

    if (!silencioso && subiuDeElo(xpTotal - xp, xpTotal)) {
        await notificationService.criarNotificacao(usuarioId, {
            tipo: 'CONQUISTA',
            titulo: 'Novo elo',
            mensagem: `Você subiu para ${elo.rotulo}!`,
            linkAcao: '/achievements',
            metadados: { tier: elo.tier, divisao: elo.divisao },
        });
    }

    return { xp, xpTotal, elo };
};

module.exports = {
    XP_POR_ACAO,
    LIMITE_TRANSACOES_POR_DIA,
    concederXp,
};
