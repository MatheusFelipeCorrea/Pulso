const logger = require('../../utils/logger');

/** Stub: a geração assíncrona de insights entra na Fase 4 (roteador Gemini → OpenRouter). */
const handleAiInsightsEvent = async (payload) => {
    logger.info(`🤖 Evento de insights recebido para o usuário ${payload?.usuarioId ?? '?'} (stub)`);
};

module.exports = { handleAiInsightsEvent };
