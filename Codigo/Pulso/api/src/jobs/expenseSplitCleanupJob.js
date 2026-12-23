const logger = require('../utils/logger');
const expenseSplitRepository = require('../repositories/expenseSplitRepository');
const reminderService = require('../services/reminderService');

const DIAS_RETENCAO_QUITADAS = 180;

/**
 * PULSO-TASK-195 (BUG-13): o delete das divisões só derruba o vínculo N:N; os lembretes de cobrança
 * ficavam sem vínculo no módulo Lembretes. Remove-os antes (com o evento do Google, se houver).
 */
const removerLembretesDasQuitadas = async (limite) => {
    const lembretes = await expenseSplitRepository.listarLembretesDeQuitadasAntigas(
        DIAS_RETENCAO_QUITADAS,
        limite
    );

    let removidos = 0;
    for (const lembrete of lembretes) {
        try {
            await reminderService.removerLembrete(lembrete.usuarioId, lembrete.id);
            removidos += 1;
        } catch (error) {
            logger.warn('Falha ao remover lembrete de divisão quitada antiga', {
                lembreteId: lembrete.id,
                error: error.message,
            });
        }
    }
    return removidos;
};

const runExpenseSplitCleanupJob = async () => {
    const limite = expenseSplitRepository.limiteQuitadasAntigas(DIAS_RETENCAO_QUITADAS);
    const lembretesRemovidos = await removerLembretesDasQuitadas(limite);
    const removidas = await expenseSplitRepository.excluirQuitadasAntigas(DIAS_RETENCAO_QUITADAS, limite);
    logger.info(`🧹 Job limpeza divisões de despesas: ${removidas} divisão(ões) removida(s)`, {
        removidas,
        lembretesRemovidos,
    });
    return { removidas, lembretesRemovidos };
};

module.exports = { runExpenseSplitCleanupJob, DIAS_RETENCAO_QUITADAS };
