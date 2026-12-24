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

const desafiosSchema = z.object({
    query: z.object({
        limite: z.coerce
            .number({ message: 'limite deve ser um número' })
            .int('limite deve ser inteiro')
            .min(1, 'limite deve ser entre 1 e 24')
            .max(24, 'limite deve ser entre 1 e 24')
            .default(12),
    }),
});

const rankingSchema = z.object({
    query: z.object({
        periodo: z.enum(['semana', 'geral'], { message: 'periodo deve ser semana ou geral' }).default('semana'),
    }),
});

const preferenciasSchema = z.object({
    body: z.object({
        ativa: z.boolean({ message: 'ativa deve ser true ou false' }),
    }),
});

const respostaQuizSchema = z.object({
    body: z.object({
        ordem: z
            .number({ message: 'ordem deve ser um número' })
            .int('ordem deve ser inteira')
            .min(1, 'ordem deve ser entre 1 e 7')
            .max(7, 'ordem deve ser entre 1 e 7'),
        escolha: z
            .number({ message: 'escolha deve ser um número ou null' })
            .int('escolha deve ser inteira')
            .min(0, 'escolha deve ser entre 0 e 3')
            .max(3, 'escolha deve ser entre 0 e 3')
            .nullable(),
    }),
});

module.exports = {
    historicoSchema,
    desafiosSchema,
    rankingSchema,
    preferenciasSchema,
    respostaQuizSchema,
};
