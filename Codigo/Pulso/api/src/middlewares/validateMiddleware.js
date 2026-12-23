const AppError = require('../utils/appError');

/**
 * No Express 5 `req.query` é um getter do protótipo (sem setter): `req.query = x` é ignorado em
 * silêncio. Uma propriedade própria no `req` sobrepõe o getter (PULSO-TASK-231, BUG-26).
 */
const definirQuery = (req, query) => {
    Object.defineProperty(req, 'query', {
        value: query,
        writable: true,
        configurable: true,
        enumerable: true,
    });
};

/**
 * Valida req.body, req.params e req.query com schema Zod.
 * @param {import('zod').ZodType} schema
 */
const validateMiddleware = (schema) => (req, res, next) => {
    const result = schema.safeParse({
        body: req.body,
        params: req.params,
        query: req.query,
    });

    if (!result.success) {
        const firstIssue = result.error.issues[0];
        const message = firstIssue?.message || 'Dados inválidos';
        return next(new AppError(message, 400));
    }

    if (result.data.body) req.body = result.data.body;
    if (result.data.params) req.params = result.data.params;
    // if (result.data.query) req.query = result.data.query; // PULSO-TASK-231: ignorado no Express 5
    if (result.data.query) definirQuery(req, result.data.query);

    next();
};

module.exports = validateMiddleware;
