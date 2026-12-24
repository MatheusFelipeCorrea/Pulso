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

module.exports = { insightsRegenerateRateLimit };
