const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

/** Regenerar não tem limite mensal (RN-126); este freio só evita cliques repetidos (5 por minuto). */
const insightsRegenerateRateLimit = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
    message: {
        status: 'error',
        message: 'Muitas regenerações seguidas. Aguarde um minuto e tente novamente.',
    },
});

/** DEV-1-21: freio para abrir painéis e mexer em sugestões. */
const insightsRateLimit = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
    message: {
        status: 'error',
        message: 'Muitas requisições seguidas. Aguarde um minuto e tente novamente.',
    },
});

module.exports = { insightsRegenerateRateLimit, insightsRateLimit };
