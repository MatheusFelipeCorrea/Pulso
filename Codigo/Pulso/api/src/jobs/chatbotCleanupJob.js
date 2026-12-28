const prisma = require('../config/database');
const logger = require('../utils/logger');

/** Conversas do assistente sem atividade há mais de 30 dias são apagadas (RN-130). */
const DIAS_RETENCAO_CONVERSAS = 30;

const runChatbotCleanupJob = async ({ agora = new Date() } = {}) => {
    const limite = new Date(agora.getTime() - DIAS_RETENCAO_CONVERSAS * 24 * 60 * 60 * 1000);
    const conversas = await prisma.conversaChat.deleteMany({ where: { atualizadoEm: { lt: limite } } });
    // Mensagens soltas (sem conversa) vêm de um desenho antigo do histórico.
    const orfas = await prisma.mensagemChat.deleteMany({ where: { conversaId: null, criadoEm: { lt: limite } } });
    logger.info(`🧹 Job limpeza do assistente: ${conversas.count} conversa(s) e ${orfas.count} mensagem(ns) solta(s) removida(s)`);
    return { conversas: conversas.count, orfas: orfas.count };
};

module.exports = { runChatbotCleanupJob, DIAS_RETENCAO_CONVERSAS };
