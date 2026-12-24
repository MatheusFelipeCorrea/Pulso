const { z } = require('zod');

const mes = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Formato inválido. Use YYYY-MM');
const chave = z.string().regex(/^(ORCAMENTO|META|LEMBRETE|GERAL):[A-Za-z0-9_-]{1,70}$/, 'Sugestão inválida');

const obterPainelSchema = z.object({ query: z.object({ mes: mes.optional() }) });
const regenerarSchema = z.object({ body: z.object({ mes: mes.optional() }) });
const scoreSchema = z.object({
    query: z.object({ dias: z.coerce.number().int().min(1).max(90).optional() }),
});
const sugestaoSchema = z.object({ body: z.object({ mes, chave }) });

module.exports = { obterPainelSchema, regenerarSchema, scoreSchema, sugestaoSchema };
