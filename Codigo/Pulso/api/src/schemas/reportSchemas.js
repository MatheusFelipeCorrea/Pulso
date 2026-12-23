const { z } = require('zod');

const ANO_MINIMO = 1970;
const ANO_MAXIMO = 2100;
const anoValido = (ano) => Number(ano) >= ANO_MINIMO && Number(ano) <= ANO_MAXIMO;

const periodoQuery = z.object({
    periodo: z
        .enum(['mes', '3m', '6m', '12m', 'ano'], {
            message: 'Período inválido. Use mes, 3m, 6m, 12m ou ano',
        })
        .optional(),
    mes: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Formato de mês inválido. Use YYYY-MM')
        .refine((mes) => anoValido(mes.slice(0, 4)), `Ano fora do intervalo ${ANO_MINIMO}-${ANO_MAXIMO}`)
        .optional(),
    ano: z
        .string()
        .regex(/^\d{4}$/, 'Formato de ano inválido. Use YYYY')
        .refine(anoValido, `Ano fora do intervalo ${ANO_MINIMO}-${ANO_MAXIMO}`)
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
