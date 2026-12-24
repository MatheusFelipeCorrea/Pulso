const logger = require('../utils/logger');
const conquistasService = require('../services/gamification/conquistasService');
const challengeService = require('../services/gamification/challengeService');

/**
 * Desafios do mês (fecha o anterior, gera o novo, atualiza o progresso) e, depois, as conquistas
 * diárias e de mês fechado (dia 1) + sincronização de quem ainda não sincronizou.
 */
const runGamificationDailyJob = async () => {
    const desafios = await challengeService.executarJobDiario();
    logger.info(`🎯 Job desafios: ${desafios.gerados} gerado(s), ${desafios.concluidos} concluído(s)`, desafios);
    const conquistas = await conquistasService.executarJobDiario();
    logger.info(
        `🏆 Job gamificação: ${conquistas.desbloqueadas} conquista(s) em ${conquistas.usuarios} usuário(s)`,
        conquistas
    );
    return { desafios, conquistas };
};

module.exports = { runGamificationDailyJob };
