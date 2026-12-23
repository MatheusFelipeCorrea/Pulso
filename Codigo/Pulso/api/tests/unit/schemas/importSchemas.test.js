const {
    analisarImportacaoSchema,
    confirmarImportacaoSchema,
} = require('../../../src/schemas/importSchemas');

describe('confirmarImportacaoSchema', () => {
    const linhaValida = {
        data: '2026-01-15T12:00:00.000Z',
        valor: '42.50',
        tipo: 'DESPESA',
        categoriaId: 'cat-1',
    };

    it('aceita origem VR quando enviada em req.body', () => {
        const result = confirmarImportacaoSchema.safeParse({
            body: {
                origem: 'VR',
                linhas: [linhaValida],
            },
            params: {},
            query: {},
        });

        expect(result.success).toBe(true);
        expect(result.data.body.origem).toBe('VR');
    });

    it('rejeita payload sem wrapper body (regressão do validateMiddleware)', () => {
        const result = confirmarImportacaoSchema.safeParse({
            origem: 'VR',
            linhas: [linhaValida],
        });

        expect(result.success).toBe(false);
    });
});

describe('analisarImportacaoSchema (BUG-18 / PULSO-TASK-218)', () => {
    it.each(['{json-invalido', 'null', '[1,2]', '"texto"', '123'])(
        'rejeita mapeamento inválido (%s) com mensagem clara',
        (mapeamento) => {
            const result = analisarImportacaoSchema.safeParse({
                body: { origem: 'CONTA', mapeamento },
                params: {},
                query: {},
            });

            expect(result.success).toBe(false);
            expect(result.error.issues[0].message).toBe('Mapeamento de colunas inválido');
        }
    );

    it('aceita mapeamento JSON válido de objeto', () => {
        const result = analisarImportacaoSchema.safeParse({
            body: {
                origem: 'CONTA',
                mapeamento: JSON.stringify({ data: 'Data', valor: 'Valor', descricao: 'Desc' }),
            },
            params: {},
            query: {},
        });

        expect(result.success).toBe(true);
    });
});
