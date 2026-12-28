const { confirmarImportacaoSchema } = require('../../../src/schemas/importSchemas');

describe('confirmação de importação: valor', () => {
    const corpo = (valor) => ({
        body: { origem: 'CONTA', linhas: [{ data: '2026-01-10', valor, tipo: 'DESPESA', categoriaId: 'c1' }] },
    });

    it.each([-500, 0, 'abc'])('recusa %p', (valor) => {
        expect(confirmarImportacaoSchema.safeParse(corpo(valor)).success).toBe(false);
    });

    it('aceita valor positivo em número ou texto', () => {
        expect(confirmarImportacaoSchema.safeParse(corpo(10.5)).success).toBe(true);
        expect(confirmarImportacaoSchema.safeParse(corpo('10.50')).success).toBe(true);
    });
});
