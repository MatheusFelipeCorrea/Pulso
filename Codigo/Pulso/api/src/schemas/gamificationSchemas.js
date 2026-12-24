const { z } = require('zod');

const historicoSchema = z.object({
    query: z.object({
        dias: z.coerce
            .number({ message: 'dias deve ser um número' })
            .int('dias deve ser inteiro')
            .min(1, 'dias deve ser entre 1 e 30')
            .max(30, 'dias deve ser entre 1 e 30')
            .default(7),
    }),
});

const preferenciasSchema = z.object({
    body: z.object({
        ativa: z.boolean({ message: 'ativa deve ser true ou false' }),
    }),
});

module.exports = {
    historicoSchema,
    preferenciasSchema,
};
