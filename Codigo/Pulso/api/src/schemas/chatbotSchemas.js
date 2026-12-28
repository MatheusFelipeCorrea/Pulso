const { z } = require('zod');

const id = z.string().trim().min(1).max(64);

const idParamSchema = z.object({ params: z.object({ id }) });

const criarConversaSchema = z.object({
    body: z.object({ titulo: z.string().trim().min(1).max(80).optional() }),
});

const renomearConversaSchema = z.object({
    params: z.object({ id }),
    body: z.object({ titulo: z.string().trim().min(1, 'Informe um título').max(80) }),
});

const enviarMensagemSchema = z.object({
    body: z.object({
        conversaId: id.optional(),
        mensagem: z.string().trim().min(1, 'Escreva uma mensagem').max(1000, 'A mensagem deve ter no máximo 1000 caracteres'),
    }),
});

const confirmarLancamentosSchema = z.object({
    body: z.strictObject({
        conversaId: id,
        mensagemId: id,
        previaIds: z.array(z.string().trim().min(1).max(20)).min(1).max(5).optional(),
    }),
});

const mensagemAlvoSchema = z.object({ body: z.strictObject({ conversaId: id, mensagemId: id }) });

module.exports = {
    idParamSchema,
    criarConversaSchema,
    renomearConversaSchema,
    enviarMensagemSchema,
    confirmarLancamentosSchema,
    mensagemAlvoSchema,
};
