const { createIdempotencyStore } = require('../../../src/messaging/idempotency');

describe('messaging/idempotency', () => {
    it('reconhece chaves marcadas até expirar o TTL', () => {
        const store = createIdempotencyStore({ ttlMs: 1000 });
        store.mark('a', 0);

        expect(store.has('a', 500)).toBe(true);
        expect(store.has('a', 1500)).toBe(false);
    });

    it('ignora mensagens sem messageId', () => {
        const store = createIdempotencyStore();
        store.mark(undefined);

        expect(store.has(undefined)).toBe(false);
        expect(store.size()).toBe(0);
    });

    it('descarta as entradas mais antigas ao atingir o limite', () => {
        const store = createIdempotencyStore({ ttlMs: 10_000, maxEntries: 2 });
        store.mark('a', 0);
        store.mark('b', 1);
        store.mark('c', 2);

        expect(store.size()).toBe(2);
        expect(store.has('a', 3)).toBe(false);
        expect(store.has('c', 3)).toBe(true);
    });
});
