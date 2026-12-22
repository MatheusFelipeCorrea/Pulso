const { listarMetasQuerySchema } = require('../../../src/schemas/metaSchemas');

const parseQuery = (query) => listarMetasQuerySchema.safeParse({ body: {}, params: {}, query });

describe('listarMetasQuerySchema (BUG-16a)', () => {
    it('aceita limite até 100', () => {
        const result = parseQuery({ limite: '100', pagina: '1' });
        expect(result.success).toBe(true);
        expect(result.data.query.limite).toBe(100);
    });

    it('rejeita limite acima de 100', () => {
        expect(parseQuery({ limite: '150' }).success).toBe(false);
    });
});
