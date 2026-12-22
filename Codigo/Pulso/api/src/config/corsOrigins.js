const env = require('./env');

const toOriginMatcher = (pattern) => {
    if (!pattern.includes('*')) return pattern;
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[a-zA-Z0-9-]+');
    return new RegExp(`^${escaped}$`);
};

const parseCorsOrigins = (value = env.CORS_ORIGIN) =>
    (value || '')
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
        .map(toOriginMatcher);

/** Formato aceito pelo pacote `cors` (usado pelo Express e pelo Socket.IO). */
const corsOriginOption = (origins = parseCorsOrigins()) => (origins.length <= 1 ? origins[0] : origins);

module.exports = { toOriginMatcher, parseCorsOrigins, corsOriginOption };
