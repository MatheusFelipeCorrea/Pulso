const prisma = require('../../config/database');
const AppError = require('../../utils/appError');
const budgetService = require('../budgetService');
const metaService = require('../metaService');
const reminderService = require('../reminderService');
const { todayInTimezone } = require('../../utils/dateTimezone');
const { calcularPainelBase } = require('./insightGenerationService');
const { validarMes, mesReferenciaDate } = require('./insightPanelService');
const { deslocarMes } = require('./insightDates');

/**
 * "Aplicar sugestão" e "Dispensar" (PULSO-FEAT-116, RN-186). A ação é recalculada no servidor na
 * hora de aplicar: nada do que o cliente mandar além de `mes` e `chave` vira parâmetro.
 */

const CHAVE_REGEX = /^(ORCAMENTO|META|LEMBRETE|GERAL):[A-Za-z0-9_-]{1,70}$/;

const validarChave = (chave) => {
    if (typeof chave !== 'string' || !CHAVE_REGEX.test(chave)) throw new AppError('Sugestão inválida', 400);
    return chave;
};

const acharAcao = (usuarioId, mes, chave) =>
    prisma.insightAcao.findUnique({
        where: { usuarioId_mesReferencia_chave: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave } },
    });

const salvarAcao = (usuarioId, mes, chave, tipo, status, referenciaId = null) =>
    prisma.insightAcao.upsert({
        where: { usuarioId_mesReferencia_chave: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave } },
        create: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave, tipo, status, referenciaId },
        update: { status, referenciaId },
    });

const criarOrcamento = async (usuarioId, mes, params) => {
    const status = await budgetService.obterStatusOrcamento(usuarioId, { mes });
    const existentes = (status.categorias ?? []).map((c) => ({
        categoriaId: c.categoriaId,
        limiteValor: c.limiteValor,
        rolloverAtivo: Boolean(c.rolloverAtivo),
    }));
    if (existentes.some((c) => c.categoriaId === params.categoriaId)) {
        throw new AppError('Essa categoria já tem orçamento neste mês', 409);
    }
    await budgetService.salvarOrcamentos(usuarioId, {
        mesReferencia: `${mes}-01`,
        limites: [...existentes, { categoriaId: params.categoriaId, limiteValor: params.limiteValor, rolloverAtivo: false }],
    });
    return params.categoriaId;
};

const criarMeta = async (usuarioId, params) => {
    const hoje = todayInTimezone();
    const dia = String(Math.min(Number(hoje.slice(8, 10)), 28)).padStart(2, '0');
    const prazo = `${deslocarMes(hoje.slice(0, 7), params.prazoMeses)}-${dia}`;
    const meta = await metaService.criarMeta(usuarioId, {
        nome: params.nome,
        valorAlvo: params.valorAlvo,
        prazo,
        descricao: 'Criada a partir de uma sugestão dos Insights',
    });
    return meta.id;
};

const criarLembrete = async (usuarioId, params) => {
    const lembrete = await reminderService.criarLembrete(usuarioId, {
        titulo: params.titulo,
        valor: params.valor,
        dataVencimento: params.dataVencimento,
        categoria: 'OUTRO',
    });
    return lembrete.id;
};

const executar = (usuarioId, mes, acao) => {
    if (acao.tipo === 'ORCAMENTO') return criarOrcamento(usuarioId, mes, acao.params);
    if (acao.tipo === 'META') return criarMeta(usuarioId, acao.params);
    if (acao.tipo === 'LEMBRETE') return criarLembrete(usuarioId, acao.params);
    throw new AppError('Sugestão sem ação disponível', 400);
};

const aplicarSugestao = async (usuarioId, { mes: mesBody, chave: chaveBody }) => {
    const mes = validarMes(mesBody);
    const chave = validarChave(chaveBody);

    const anterior = await acharAcao(usuarioId, mes, chave);
    if (anterior?.status === 'APLICADA') {
        return { status: 'APLICADA', tipo: anterior.tipo, referenciaId: anterior.referenciaId, jaAplicada: true };
    }

    const { painel, acionaveis } = await calcularPainelBase(usuarioId, mes);
    const sugestao = painel.semDados ? null : (acionaveis ?? []).find((s) => s.chave === chave);
    if (!sugestao?.acao) throw new AppError('Essa sugestão não está mais disponível', 404);

    const referenciaId = await executar(usuarioId, mes, sugestao.acao);
    await salvarAcao(usuarioId, mes, chave, sugestao.tipo, 'APLICADA', referenciaId);
    return { status: 'APLICADA', tipo: sugestao.tipo, referenciaId, jaAplicada: false };
};

const dispensarSugestao = async (usuarioId, { mes: mesBody, chave: chaveBody }) => {
    const mes = validarMes(mesBody);
    const chave = validarChave(chaveBody);
    const anterior = await acharAcao(usuarioId, mes, chave);
    if (anterior?.status === 'APLICADA') return { status: 'APLICADA', tipo: anterior.tipo, referenciaId: anterior.referenciaId };
    const tipo = chave.split(':')[0];
    await salvarAcao(usuarioId, mes, chave, tipo, 'DISPENSADA');
    return { status: 'DISPENSADA', tipo, referenciaId: null };
};

module.exports = { aplicarSugestao, dispensarSugestao, validarChave };
