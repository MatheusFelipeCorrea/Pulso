const { z } = require('zod');

const origemSchema = z.enum(['CONTA', 'VT', 'VA', 'VR']);

const linhaConfirmacaoSchema = z.object({
    id: z.string().optional(),
    data: z.string().min(1),
    valor: z
        .union([z.string(), z.number()])
        .refine((v) => Number(v) > 0 && Number(v) <= 9999999999.99, { message: 'Valor inválido na importação' }),
    descricao: z.string().max(255).optional().nullable(),
    tipo: z.enum(['RECEITA', 'DESPESA']),
    categoriaId: z.string().min(1),
    incluir: z.boolean().optional(),
    duplicata: z.boolean().optional(),
});

const confirmarImportacaoSchema = z.object({
    body: z.object({
        origem: origemSchema,
        linhas: z.array(linhaConfirmacaoSchema),
        saldoExtrato: z.union([z.string(), z.number()]).optional().nullable(),
    }),
});

const isMapeamentoObjetoValido = (raw) => {
    if (raw === undefined || raw === '') return true;
    try {
        const parsed = JSON.parse(raw);
        return Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
    } catch {
        return false;
    }
};

const analisarImportacaoSchema = z.object({
    body: z.object({
        origem: origemSchema,
        // PULSO-TASK-218 (BUG-18): validar que mapeamento é JSON de objeto válido
        mapeamento: z
            .string()
            .optional()
            .refine(isMapeamentoObjetoValido, {
                message: 'Mapeamento de colunas inválido',
            }),
    }),
});

module.exports = {
    analisarImportacaoSchema,
    confirmarImportacaoSchema,
};
