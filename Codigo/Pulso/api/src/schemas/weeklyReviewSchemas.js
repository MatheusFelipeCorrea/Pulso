const { z } = require('zod');

const semanaInicio = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Semana inválida');

const confirmarSchema = z.object({
    body: z.object({
        semanaInicio,
        transacaoIds: z.array(z.string().min(1).max(60)).min(1, 'Informe ao menos uma transação').max(500),
    }),
});
const concluirSchema = z.object({ body: z.object({ semanaInicio }) });

module.exports = { confirmarSchema, concluirSchema };
