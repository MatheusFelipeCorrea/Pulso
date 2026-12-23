const { z } = require('zod');

const periodoQuery = z.object({
    periodo: z
        .enum(['mes', '3m', '6m', '12m', 'ano'], {
            message: 'Período inválido. Use mes, 3m, 6m, 12m ou ano',
        })
        .optional(),
    mes: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Formato de mês inválido. Use YYYY-MM')
        .optional(),
    ano: z
        .string()
        .regex(/^\d{4}$/, 'Formato de ano inválido. Use YYYY')
        .optional(),
});

const relatorioPeriodoSchema = z.object({
    query: periodoQuery,
});

const relatorioCategoriaSchema = z.object({
    params: z.object({
        categoriaId: z.string().min(1, 'Categoria é obrigatória'),
    }),
    query: periodoQuery,
});

module.exports = {
    relatorioPeriodoSchema,
    relatorioCategoriaSchema,
};
