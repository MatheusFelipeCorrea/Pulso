const { z } = require('zod');
const { CATEGORIAS } = require('../constants/notificationCategories');

const senhaForteRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

const novaSenha = z
    .string()
    .max(72, 'A senha pode ter no máximo 72 caracteres.')
    .regex(
        senhaForteRegex,
        'Senha deve ter no mínimo 8 caracteres, 1 minúscula, 1 maiúscula, 1 número e 1 caractere especial.'
    );

const corpo = (shape) => z.object({ body: z.object(shape) });

const confirmacaoIgual = [
    (data) => data.body.novaSenha === data.body.confirmarSenha,
    { message: 'As senhas não conferem.' },
];

const atualizarPerfilSchema = corpo({
    nome: z.string().trim().min(3, 'Nome deve ter no mínimo 3 caracteres').max(120).optional(),
    telefone: z
        .string()
        .trim()
        .max(20, 'Telefone muito longo.')
        .regex(/^[\d\s()+-]*$/, 'Telefone inválido.')
        .nullable()
        .optional(),
    modoUso: z.enum(['ESTAGIARIO', 'CLT', 'PJ', 'PESSOA_FISICA'], { message: 'Modo de uso inválido.' }).optional(),
});

const trocarSenhaSchema = corpo({
    senhaAtual: z.string().min(1, 'Informe a senha atual.'),
    novaSenha,
    confirmarSenha: z.string(),
}).refine(...confirmacaoIgual);

const definirSenhaSchema = corpo({ novaSenha, confirmarSenha: z.string() }).refine(...confirmacaoIgual);

const valor = z
    .number({ message: 'Valor inválido.' })
    .min(0, 'O valor não pode ser negativo.')
    .max(9999999999, 'Valor muito alto.')
    .optional();

const dia = z
    .number({ message: 'Dia inválido.' })
    .int('O dia precisa ser um número inteiro.')
    .min(1, 'O dia deve estar entre 1 e 31.')
    .max(31, 'O dia deve estar entre 1 e 31.')
    .optional();

const receitasSchema = corpo({
    valorSalario: valor,
    diaSalario: dia,
    valorVa: valor,
    diaVa: dia,
    valorVr: valor,
    diaVr: dia,
    valorVt: valor,
    diaVt: dia,
    valorPadraoPassagem: z
        .number({ message: 'Valor de passagem inválido.' })
        .positive('A passagem precisa ser maior que zero.')
        .max(99999999, 'Valor muito alto.')
        .nullable()
        .optional(),
});

const preferenciasSchema = corpo({
    notificacoes: z
        .object(Object.fromEntries(Object.keys(CATEGORIAS).map((c) => [c, z.boolean().optional()])))
        .optional(),
    participaRanking: z.boolean().optional(),
});

const senhaAtualSchema = corpo({ senhaAtual: z.string().optional() });

const confirmarGoogleSchema = corpo({ token: z.string().min(1, 'Autorização ausente.') });

const excluirContaSchema = corpo({ senha: z.string().optional(), confirmacao: z.string().optional() });

module.exports = {
    atualizarPerfilSchema,
    trocarSenhaSchema,
    definirSenhaSchema,
    receitasSchema,
    preferenciasSchema,
    senhaAtualSchema,
    confirmarGoogleSchema,
    excluirContaSchema,
};
