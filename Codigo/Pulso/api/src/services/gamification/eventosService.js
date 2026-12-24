const logger = require('../../utils/logger');
const gamificationService = require('../gamificationService');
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
    });

/** Meta concluída: +100 XP, uma vez por meta. */
const aposMetaConcluida = (usuarioId, meta) =>
    semDerrubar('meta', usuarioId, () =>
        xpService.concederXp(usuarioId, {
            origem: 'META_CONCLUIDA',
            xp: xpService.XP_POR_ACAO.META_CONCLUIDA,
            referenciaId: meta.id,
            descricao: `Meta concluída: ${meta.nome}`,
        })
    );

module.exports = {
    aposTransacaoCriada,
    aposMetaConcluida,
};
