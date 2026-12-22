const { createPersistentIdempotencyStore } = require('../../../src/messaging/idempotency');

/** Banco falso em memória que sobrevive à "reinicialização" (nova instância do store). */
const criarBancoFalso = () => {
    const rows = new Map();
    return {
        rows,
        findUnique: jest.fn(async ({ where }) => rows.get(where.id) ?? null),
        upsert: jest.fn(async ({ where, create, update }) => {
            const atual = rows.get(where.id);
            rows.set(where.id, atual ? { ...atual, ...update } : { processadoEm: new Date(), ...create });
        }),
        deleteMany: jest.fn(async ({ where }) => {
            for (const [id, row] of rows) if (row.processadoEm < where.processadoEm.lt) rows.delete(id);
        }),
    };
};

describe('messaging/idempotency — store persistente (PULSO-TASK-225 / BUG-24)', () => {
    it('lembra a mensagem processada depois de um reinício (novo store, mesmo banco)', async () => {
        const model = criarBancoFalso();
        const antes = createPersistentIdempotencyStore({ getModel: () => model });
        await antes.mark('m-1', 'debt-alert');

        const depoisDoReinicio = createPersistentIdempotencyStore({ getModel: () => model });
        expect(depoisDoReinicio.size()).toBe(0);
        expect(await depoisDoReinicio.has('m-1')).toBe(true);
        expect(depoisDoReinicio.size()).toBe(1); // aquece o cache
    });

    it('não considera mensagens desconhecidas nem sem id', async () => {
        const store = createPersistentIdempotencyStore({ getModel: () => criarBancoFalso() });

        expect(await store.has('nova')).toBe(false);
        expect(await store.has(undefined)).toBe(false);
        await store.mark(undefined);
    });

    it('ignora registros mais antigos que o TTL', async () => {
        const model = criarBancoFalso();
        model.rows.set('velha', { processadoEm: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) });
        const store = createPersistentIdempotencyStore({ getModel: () => model, ttlMs: 24 * 60 * 60 * 1000 });

        expect(await store.has('velha')).toBe(false);
    });

    it('degrada para memória quando o banco falha, sem lançar erro', async () => {
        const model = {
            findUnique: jest.fn().mockRejectedValue(new Error('db fora')),
            upsert: jest.fn().mockRejectedValue(new Error('db fora')),
            deleteMany: jest.fn(),
        };
        const logger = { warn: jest.fn() };
        const store = createPersistentIdempotencyStore({ getModel: () => model, logger });

        expect(await store.has('m-1')).toBe(false);
        await expect(store.mark('m-1', 'fila')).resolves.toBeUndefined();
        expect(await store.has('m-1')).toBe(true); // cache de memória
        expect(logger.warn).toHaveBeenCalled();
    });

    it('funciona (só memória) quando o model ainda não existe no client', async () => {
        const store = createPersistentIdempotencyStore({ getModel: () => undefined });

        await store.mark('m-1', 'fila');
        expect(await store.has('m-1')).toBe(true);
        expect(await store.has('m-2')).toBe(false);
    });

    it('limpa registros expirados no máximo uma vez por intervalo', async () => {
        const model = criarBancoFalso();
        const store = createPersistentIdempotencyStore({ getModel: () => model, cleanupIntervalMs: 1000 });

        await store.mark('a', 'fila', 10_000);
        await store.mark('b', 'fila', 10_500);
        await store.mark('c', 'fila', 12_000);

        expect(model.deleteMany).toHaveBeenCalledTimes(2);
    });
});