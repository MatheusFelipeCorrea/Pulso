const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_MAX_ENTRIES = 5000;

const createIdempotencyStore = ({ ttlMs = DEFAULT_TTL_MS, maxEntries = DEFAULT_MAX_ENTRIES } = {}) => {
    const processed = new Map();

    const prune = (now) => {
        for (const [key, expiresAt] of processed) {
            if (expiresAt > now && processed.size <= maxEntries) break;
            processed.delete(key);
        }
    };

    return {
        has(key, now = Date.now()) {
            if (!key) return false;
            const expiresAt = processed.get(key);
            if (expiresAt === undefined) return false;
            if (expiresAt <= now) {
                processed.delete(key);
                return false;
            }
            return true;
        },
        mark(key, now = Date.now()) {
            if (!key) return;
            processed.delete(key);
            processed.set(key, now + ttlMs);
            prune(now);
        },
        size: () => processed.size,
    };
};

module.exports = { createIdempotencyStore };
