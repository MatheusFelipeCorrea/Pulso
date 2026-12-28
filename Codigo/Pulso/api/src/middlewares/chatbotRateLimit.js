const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const porUsuario = (req) => req.user?.id ?? ipKeyGenerator(req.ip);

const criarLimite = (max, message) =>
    rateLimit({
        windowMs: 60 * 1000,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        keyGenerator: porUsuario,
        message: { status: 'error', message },
    });

/** Mensagens ao assistente: 20 por minuto por usuário (cada uma pode chamar a IA). */
const chatbotMessageRateLimit = criarLimite(20, 'Muitas mensagens seguidas. Aguarde um minuto e tente novamente.');

/** Leitura de cupom por foto: 5 por minuto (visão é mais cara). */
const chatbotReceiptRateLimit = criarLimite(5, 'Muitas fotos seguidas. Aguarde um minuto e tente novamente.');

/** Confirmar, descartar, desfazer e atalhos: 30 por minuto (DEV-1-21). */
const chatbotActionRateLimit = criarLimite(30, 'Muitas ações seguidas. Aguarde um minuto e tente novamente.');

module.exports = { chatbotMessageRateLimit, chatbotReceiptRateLimit, chatbotActionRateLimit };
