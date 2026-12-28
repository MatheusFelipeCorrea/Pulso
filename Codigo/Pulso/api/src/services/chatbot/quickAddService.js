const { z } = require('zod');
const prisma = require('../../config/database');
const AppError = require('../../utils/appError');
const logger = require('../../utils/logger');
const transactionService = require('../transactionService');
const categoryService = require('../categoryService');
const { sugerirCategoria } = require('../categorySuggestionService');
const { validarRecursoCategoria } = require('../../utils/recursoCategoriaRules');
const { dataValida, addDaysToDateOnly } = require('./chatDates');
const { normalizar } = require('./quickAddParser');
const { parseVencimentoDate } = require('../../utils/dateTimezone');
const { comMensagemTravada } = require('./chatLock');
const { mapMensagem, HORAS_DESFAZER } = require('./chatMessageMapper');

/**
 * Lançamento rápido pelo chat (PULSO-FEAT-109/113). A IA e o parser só propõem rascunhos: o
 * servidor monta PRÉVIAS e as guarda na própria mensagem. Nada é gravado até o usuário confirmar,
 * e a confirmação usa a prévia do servidor — nunca valores vindos do cliente (RN-180, RN-183).
 */

const MAX_VALOR = 10_000_000;
const MAX_DIAS_PARA_TRAS = 366;
const RECURSOS = ['DINHEIRO', 'VA', 'VR', 'VT', 'POUPANCA'];


const rascunhoSchema = z.object({
    tipo: z.enum(['DESPESA', 'RECEITA']),
    valor: z.coerce.number().positive().max(MAX_VALOR),
    descricao: z.string().optional().nullable(),
    data: z.string().optional().nullable(),
    categoria: z.string().optional().nullable(),
    recurso: z.string().optional().nullable(),
});

const limparDescricao = (texto, padrao) => {
    const limpo = String(texto ?? '')
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/https?:\/\/\S+/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 100);
    return limpo || padrao;
};

const acharCategoria = (categorias, nome) => {
    const alvo = normalizar(nome);
    if (alvo.length < 3) return null;
    const exata = categorias.find((c) => normalizar(c.nome) === alvo);
    if (exata) return exata;
    return categorias.find((c) => normalizar(c.nome).includes(alvo) || alvo.includes(normalizar(c.nome))) ?? null;
};

const resolverCategoria = async (usuarioId, categorias, { tipo, categoria, descricao }) => {
    const pelaIa = acharCategoria(categorias, categoria);
    if (pelaIa) return pelaIa;
    try {
        const { categoriaId } = await sugerirCategoria(usuarioId, { tipo, descricao });
        const sugerida = categorias.find((c) => c.id === categoriaId);
        if (sugerida) return sugerida;
    } catch (error) {
        logger.warn(`Chat: sugestão de categoria falhou (${error.message})`);
    }
    return categorias.find((c) => normalizar(c.nome) === 'outros') ?? null;
};

/**
 * Rascunhos → prévias validadas. Rascunho inválido (valor ≤ 0, tipo estranho) é descartado.
 * @returns {Promise<{ previas: object[], avisos: string[] }>}
 */
const montarPrevias = async (usuarioId, rascunhos, { hoje }) => {
    const previas = [];
    const avisos = [];
    if (!Array.isArray(rascunhos) || !rascunhos.length) return { previas, avisos };

    let categoriasPorTipo = await prisma.categoria.findMany({ where: { usuarioId }, select: { id: true, nome: true, tipo: true, grupoBeneficio: true } });
    if (!categoriasPorTipo.length) {
        await categoryService.seedCategoriasPadrao(usuarioId);
        categoriasPorTipo = await prisma.categoria.findMany({ where: { usuarioId }, select: { id: true, nome: true, tipo: true, grupoBeneficio: true } });
    }

    for (const bruto of rascunhos) {
        const lido = rascunhoSchema.safeParse(bruto);
        if (!lido.success) {
            avisos.push('Ignorei um lançamento que não consegui entender.');
            continue;
        }
        const r = lido.data;
        const valor = Math.round(r.valor * 100) / 100;
        const descricao = limparDescricao(r.descricao, r.tipo === 'RECEITA' ? 'Receita' : 'Despesa');

        let data = r.data && dataValida(r.data) ? r.data : hoje;
        if (data > hoje) data = hoje;
        if (data < addDaysToDateOnly(hoje, -MAX_DIAS_PARA_TRAS)) data = hoje;

        const doTipo = categoriasPorTipo.filter((c) => c.tipo === r.tipo);
        const categoria = await resolverCategoria(usuarioId, doTipo, { tipo: r.tipo, categoria: r.categoria, descricao });

        let recurso = RECURSOS.includes(String(r.recurso).toUpperCase()) ? String(r.recurso).toUpperCase() : 'DINHEIRO';
        const previa = {
            id: `p${previas.length + 1}`,
            tipo: r.tipo,
            valor,
            descricao,
            data,
            categoriaId: categoria?.id ?? null,
            categoriaNome: categoria?.nome ?? null,
            recurso,
            status: 'PENDENTE',
        };
        if (!categoria) {
            previa.aviso = 'Não encontrei uma categoria para este lançamento. Crie uma categoria em Transações antes de confirmar.';
        } else {
            try {
                validarRecursoCategoria(recurso, categoria, r.tipo);
            } catch {
                recurso = 'DINHEIRO';
                previa.recurso = recurso;
                previa.aviso = `${categoria.nome} não aceita esse benefício, então usei Dinheiro.`;
            }
        }
        previas.push(previa);
    }
    return { previas, avisos };
};

const textoDasPrevias = (previas, ignorados = 0) => {
    const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const linhas = previas.map((p) => `${p.tipo === 'RECEITA' ? 'Receita' : 'Despesa'} de ${brl(p.valor)} (${p.descricao})`);
    const base =
        previas.length === 1
            ? `Entendi: ${linhas[0]}. Confira e confirme para registrar.`
            : `Entendi ${previas.length} lançamentos: ${linhas.join('; ')}. Confira e confirme para registrar.`;
    return ignorados > 0 ? `${base} Registro até 5 por mensagem, então deixei ${ignorados} de fora.` : base;
};

const marcarPrevias = (previas, ids, status) =>
    previas.map((p) => (ids.has(p.id) && p.status === 'PENDENTE' ? { ...p, status } : p));

/** Confirma uma, várias ou todas as prévias pendentes de uma mensagem. */
const confirmarPrevias = (usuarioId, { conversaId, mensagemId, previaIds }) =>
    comMensagemTravada(usuarioId, { conversaId, mensagemId }, 'Estes lançamentos já estão sendo confirmados', async (mensagem, trava) => {
        const metadados = mensagem.metadados ?? {};
        if (!Array.isArray(metadados.previas)) throw new AppError('Esta mensagem não tem lançamentos para confirmar', 404);

        const alvo = previaIds?.length ? new Set(previaIds) : null;
        const pendentes = metadados.previas.filter((p) => p.status === 'PENDENTE' && (!alvo || alvo.has(p.id)));
        if (!pendentes.length) throw new AppError('Não há lançamentos pendentes para confirmar', 409);

        await trava.reservar();
        const previas = [...metadados.previas];
        const anteriores = metadados.lote?.desfeito ? [] : (metadados.lote?.transacaoIds ?? []);
        const transacaoIds = [...anteriores];
        const falhas = [];

        for (const previa of pendentes) {
            const indice = previas.findIndex((p) => p.id === previa.id);
            try {
                if (!previa.categoriaId) throw new AppError(previa.aviso ?? 'Sem categoria para este lançamento', 400);
                const criada = await transactionService.criarTransacao(usuarioId, {
                    tipo: previa.tipo,
                    categoriaId: previa.categoriaId,
                    recurso: previa.recurso,
                    valor: previa.valor,
                    descricao: previa.descricao,
                    // data: previa.data, // DEV-1-01: 'YYYY-MM-DD' virava o dia anterior em São Paulo
                    data: parseVencimentoDate(previa.data),
                    recorrente: false,
                });
                trava.marcarEscrita();
                previas[indice] = { ...previa, status: 'CONFIRMADA' };
                transacaoIds.push(criada.id);
            } catch (error) {
                falhas.push({ previaId: previa.id, mensagem: error.statusCode ? error.message : 'Não foi possível registrar este lançamento' });
                if (!error.statusCode) logger.error(`Chat: falha ao confirmar lançamento (${error.message})`);
            }
        }

        const criados = transacaoIds.length - anteriores.length;
        const novos = {
            ...metadados,
            previas,
            ...(criados > 0 ? { lote: { transacaoIds, confirmadoEm: new Date().toISOString(), desfeito: false } } : {}),
        };
        const atualizada = await trava.salvar(novos);
        return { criados, falhas, mensagem: mapMensagem(atualizada) };
    });

/** Descarta as prévias pendentes (lançamentos ou ação) de uma mensagem. */
const descartarPrevias = (usuarioId, { conversaId, mensagemId }) =>
    comMensagemTravada(usuarioId, { conversaId, mensagemId }, 'Esta mensagem está sendo processada', async (mensagem, trava) => {
        const metadados = mensagem.metadados ?? {};
        if (mensagem.metadados) await trava.reservar();
        const novos = { ...metadados };
        if (Array.isArray(metadados.previas)) {
            novos.previas = marcarPrevias(metadados.previas, new Set(metadados.previas.map((p) => p.id)), 'DESCARTADA');
        }
        if (metadados.acao?.status === 'PENDENTE') novos.acao = { ...metadados.acao, status: 'DESCARTADA' };
        const atualizada = await trava.salvar(novos);
        return { mensagem: mapMensagem(atualizada) };
    });

/**
 * Desfaz o ÚLTIMO lote criado pelo chat: do próprio usuário, em até 24 h e ainda não desfeito (RN-183).
 */
const desfazerUltimoLote = (usuarioId, { conversaId, mensagemId }, { agora = new Date() } = {}) =>
    comMensagemTravada(usuarioId, { conversaId, mensagemId }, 'Estes lançamentos já estão sendo processados', async (alvo, trava) => {
        const lote = alvo.metadados?.lote;
        if (!lote?.transacaoIds?.length) throw new AppError('Esta mensagem não tem lançamentos para desfazer', 404);
        if (lote.desfeito) throw new AppError('Estes lançamentos já foram desfeitos', 409);

        const limite = new Date(new Date(lote.confirmadoEm).getTime() + HORAS_DESFAZER * 3600 * 1000);
        if (agora > limite) throw new AppError(`O prazo de ${HORAS_DESFAZER} horas para desfazer terminou`, 409);

        // DEV-1-09: procura pelo horário da confirmação e conta também lotes já desfeitos.
        const recentes = await prisma.mensagemChat.findMany({
            where: {
                usuarioId,
                papel: 'assistant',
                metadados: { path: ['lote', 'confirmadoEm'], gte: new Date(lote.confirmadoEm).toISOString() },
            },
            select: { id: true, metadados: true },
        });
        const ultimo = recentes
            .filter((m) => m.metadados?.lote?.confirmadoEm)
            .sort((a, b) => new Date(b.metadados.lote.confirmadoEm) - new Date(a.metadados.lote.confirmadoEm))[0];
        if (!ultimo || ultimo.id !== alvo.id) {
            throw new AppError('Só é possível desfazer o último lançamento feito pelo chat', 409);
        }

        await trava.reservar();
        let removidas = 0;
        for (const transacaoId of lote.transacaoIds) {
            try {
                await transactionService.excluirTransacao(usuarioId, transacaoId);
                removidas += 1;
            } catch (error) {
                if (error.statusCode !== 404) throw error; // já tinha sido excluída por outra tela
            }
        }

        const previas = (alvo.metadados.previas ?? []).map((p) => (p.status === 'CONFIRMADA' ? { ...p, status: 'DESFEITA' } : p));
        const atualizada = await trava.salvar({
            ...alvo.metadados,
            previas,
            lote: { ...lote, desfeito: true },
        });
        return { removidas, mensagem: mapMensagem(atualizada) };
    });

module.exports = {
    montarPrevias,
    textoDasPrevias,
    confirmarPrevias,
    descartarPrevias,
    desfazerUltimoLote,
    acharCategoria,
};

