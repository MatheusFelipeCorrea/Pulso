const logger = require('../utils/logger');
const conquistasService = require('../services/gamification/conquistasService');

/** Conquistas diárias e de mês fechado (dia 1) + sincronização de quem ainda não sincronizou. */
const runGamificationDailyJob = async () => {
    const conquistas = await conquistasService.executarJobDiario();
    logger.info(
        `🏆 Job gamificação: ${conquistas.desbloqueadas} conquista(s) em ${conquistas.usuarios} usuário(s)`,
        conquistas
    );
    return { conquistas };
};

module.exports = { runGamificationDailyJob };
