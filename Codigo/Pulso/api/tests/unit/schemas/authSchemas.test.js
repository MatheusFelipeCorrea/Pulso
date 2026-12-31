const { registerSchema, loginSchema } = require('../../../src/schemas/authSchemas');

const cadastro = {
    nome: 'Ana Souza',
    email: 'ana@pulso.dev',
    senha: 'Pulso@123',
    confirmarSenha: 'Pulso@123',
    aceitarTermos: true,
};

describe('authSchemas', () => {
    it('só cadastra com os termos aceitos', () => {
        expect(registerSchema.safeParse({ body: cadastro }).success).toBe(true);
        expect(registerSchema.safeParse({ body: { ...cadastro, aceitarTermos: false } }).success).toBe(false);
        expect(registerSchema.safeParse({ body: { ...cadastro, aceitarTermos: undefined } }).success).toBe(false);
    });

    it('login aceita email e recusa nome', () => {
        expect(loginSchema.safeParse({ body: { email: ' ana@pulso.dev ', senha: 'x' } }).success).toBe(true);
        expect(loginSchema.safeParse({ body: { email: 'Ana Souza', senha: 'x' } }).success).toBe(false);
    });
});
