const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_MAX_ENTRIES = 5000;
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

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

/**
 * Idempotência persistente (PULSO-TASK-225 / BUG-24): sobrevive a reinício e a mais de uma instância.
 * Usa a tabela `mensagens_processadas` via Prisma (`getModel` é lazy para não exigir o client no import),
 * com o store em memória como cache de 1º nível. Se o banco falhar, degrada para só memória em vez de
 * derrubar o consumo (o comportamento anterior continua valendo).
 */
const createPersistentIdempotencyStore = ({
    getModel,
    ttlMs = DEFAULT_TTL_MS,
    maxEntries = DEFAULT_MAX_ENTRIES,
    logger = null,
    cleanupIntervalMs = CLEANUP_INTERVAL_MS,
} = {}) => {
    const memory = createIdempotencyStore({ ttlMs, maxEntries });
    let lastCleanup = 0;

    const warn = (message) => logger?.warn?.(message);

    const cleanup = async (model, now) => {
        if (now - lastCleanup < cleanupIntervalMs) return;
        lastCleanup = now;
        try {
            await model.deleteMany({ where: { processadoEm: { lt: new Date(now - ttlMs) } } });
        } catch (error) {
            warn(`🐇 Limpeza da idempotência falhou: ${error.message}`);
        }
    };

    return {
        async has(key, now = Date.now()) {
            if (!key) return false;
            if (memory.has(key, now)) return true;

            try {
                const model = getModel();
                if (!model) return false;
                const row = await model.findUnique({ where: { id: key } });
                if (!row) return false;
                if (new Date(row.processadoEm).getTime() <= now - ttlMs) return false;
                memory.mark(key, now);
                return true;
            } catch (error) {
                warn(`🐇 Consulta de idempotência falhou (usando só memória): ${error.message}`);
                return false;
            }
        },
        async mark(key, fila = null, now = Date.now()) {
            if (!key) return;
            memory.mark(key, now);

            try {
                const model = getModel();
                if (!model) return;
                await model.upsert({
                    where: { id: key },
                    create: { id: key, fila },
                    update: { processadoEm: new Date(now), fila },
                });
                await cleanup(model, now);
            } catch (error) {
                warn(`🐇 Gravação de idempotência falhou (mantida só em memória): ${error.message}`);
            }
        },
        size: () => memory.size(),
    };
};

module.exports = { createIdempotencyStore, createPersistentIdempotencyStore };
