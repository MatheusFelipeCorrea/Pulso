const logger = require('../../utils/logger');
const gamificationService = require('../gamificationService');
const conquistasService = require('./conquistasService');
const challengeService = require('./challengeService');
const streakService = require('./streakService');
const xpService = require('./xpService');

/** Falha na gamificação nunca derruba a operação principal (criar transação, concluir meta…). */
const semDerrubar = async (evento, usuarioId, fn) => {
    try {
        await fn();
    } catch (error) {
        logger.error(`[gamificacao] ${evento} falhou para ${usuarioId}: ${error?.message ?? error}`);
    }
};

/** O desafio mensal tem a própria proteção: se falhar, as conquistas seguem. */
const progressoDoDesafio = (usuarioId, evento) =>
    semDerrubar('desafio', usuarioId, () => challengeService.atualizarProgresso(usuarioId, evento));

/** Transação criada: dia ativo no streak, +5 XP (máx. 3 por dia) e conquistas. */
const aposTransacaoCriada = (usuarioId, transacaoId) =>
    semDerrubar('transacao', usuarioId, async () => {
        const streak = await streakService.registrarDiaAtivo(usuarioId, 'TRANSACAO');
        if (!streak) return;

        await xpService.concederXp(usuarioId, {
            origem: 'TRANSACAO',
            xp: xpService.XP_POR_ACAO.TRANSACAO,
            referenciaId: transacaoId,
            descricao: 'Transação registrada',
        });
        await gamificationService.processarAposTransacao(usuarioId, streak.antes, streak.depois);
        await progressoDoDesafio(usuarioId, 'TRANSACAO');
        await conquistasService.avaliarEvento(usuarioId, 'TRANSACAO');
    });

/** Meta concluída: +100 XP, uma vez por meta, e conquistas de Metas. */
const aposMetaConcluida = (usuarioId, meta) =>
    semDerrubar('meta', usuarioId, async () => {
        await xpService.concederXp(usuarioId, {
            origem: 'META_CONCLUIDA',
            xp: xpService.XP_POR_ACAO.META_CONCLUIDA,
            referenciaId: meta.id,
            descricao: `Meta concluída: ${meta.nome}`,
        });
        await conquistasService.avaliarEvento(usuarioId, 'META');
    });

/**
 * Gancho genérico das conquistas e do progresso do desafio mensal (`CATEGORIA`, `ORCAMENTO`, `META`, `APORTE`, `IMPORTACAO`,
 * `DIVIDA`, `VIAGEM`, `GRUPO`, `DIVISAO`, `COMPRA`, `QUIZ`, `DESAFIO`).
 */
const aposEvento = (usuarioId, evento) =>
    semDerrubar(evento.toLowerCase(), usuarioId, async () => {
        await progressoDoDesafio(usuarioId, evento);
        await conquistasService.avaliarEvento(usuarioId, evento);
    });

module.exports = {
    aposTransacaoCriada,
    aposMetaConcluida,
    aposEvento,
};
