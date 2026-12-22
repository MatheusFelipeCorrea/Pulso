const { criarLembreteSchema, atualizarLembreteSchema } = require('../../../src/schemas/reminderSchemas');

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
