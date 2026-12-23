const {
    criarLembreteSchema,
    atualizarLembreteSchema,
    queryMesSchema,
    queryDataSchema,
} = require('../../../src/schemas/reminderSchemas');

describe('reminderSchemas — repetirCadaDias (BUG-10)', () => {
    const corpoCriacao = {
        titulo: 'Conta',
        dataVencimento: '2026-01-12T12:00:00.000Z',
    };

    it('mantém repetirCadaDias na criação', () => {
        const { body } = criarLembreteSchema.parse({ body: { ...corpoCriacao, repetirCadaDias: 3 } });
        expect(body.repetirCadaDias).toBe(3);
    });

    it('mantém repetirCadaDias na edição e aceita null para desligar', () => {
        const comValor = atualizarLembreteSchema.parse({
            params: { id: 'l1' },
            body: { repetirCadaDias: '5' },
        });
        const desligado = atualizarLembreteSchema.parse({
            params: { id: 'l1' },
            body: { repetirCadaDias: null },
        });

        expect(comValor.body.repetirCadaDias).toBe(5);
        expect(desligado.body.repetirCadaDias).toBeNull();
    });

    it.each([0, -2, 1.5])('rejeita repetirCadaDias inválido (%p)', (valor) => {
        expect(() =>
            criarLembreteSchema.parse({ body: { ...corpoCriacao, repetirCadaDias: valor } })
        ).toThrow();
    });
});

describe('reminderSchemas — incluirHistorico do calendário (PRD-10)', () => {
    it.each([true, 'true', 'false'])('preserva incluirHistorico=%p na visão do mês e no dia', (valor) => {
        const mes = queryMesSchema.parse({ query: { mes: '2026-01', incluirHistorico: valor } });
        const dia = queryDataSchema.parse({ query: { data: '2026-01-10', incluirHistorico: valor } });

        expect(mes.query.incluirHistorico).toBe(valor);
        expect(dia.query.incluirHistorico).toBe(valor);
    });

    it('incluirHistorico é opcional', () => {
        expect(queryMesSchema.parse({ query: {} }).query.incluirHistorico).toBeUndefined();
    });

    it('rejeita valor inválido', () => {
        expect(() => queryMesSchema.parse({ query: { incluirHistorico: 'talvez' } })).toThrow();
    });
});