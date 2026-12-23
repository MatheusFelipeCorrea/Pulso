const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

/**
 * A exportação devolve até `LIMITE_EXPORTACAO` linhas por chamada; o limite por usuário
 * evita que cliques repetidos ou scripts sobrecarreguem a API (Render Free).
 */
const reportExportRateLimit = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip),
    message: {
        status: 'error',
        message: 'Muitas exportações seguidas. Aguarde um minuto e tente novamente.',
    },
});

module.exports = { reportExportRateLimit };
