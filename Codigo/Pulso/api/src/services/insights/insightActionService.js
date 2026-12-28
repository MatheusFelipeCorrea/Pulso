const prisma = require('../../config/database');
const AppError = require('../../utils/appError');
const logger = require('../../utils/logger');
const budgetService = require('../budgetService');
const metaService = require('../metaService');
const reminderService = require('../reminderService');
const { todayInTimezone } = require('../../utils/dateTimezone');
const { calcularPainelBase } = require('./insightGenerationService');
const { validarMes, mesReferenciaDate } = require('./insightPanelService');
const { deslocarMes } = require('./insightDates');
const { normalizarDescricao } = require('./insightExtras');

/**
 * "Aplicar sugestão" e "Dispensar" (PULSO-FEAT-116, RN-186). A ação usa os parâmetros que o
 * servidor guardou no painel exibido, depois de revalidar as pré-condições: nada do que o cliente
 * mandar além de `mes` e `chave` vira parâmetro.
 */

const CHAVE_REGEX = /^(ORCAMENTO|META|LEMBRETE|GERAL):[A-Za-z0-9_-]{1,70}$/;
const TIPOS_COM_ACAO = new Set(['ORCAMENTO', 'META', 'LEMBRETE']);
const RESERVA_MS = 2 * 60 * 1000;
const filas = new Map();

const validarChave = (chave) => {
    if (typeof chave !== 'string' || !CHAVE_REGEX.test(chave)) throw new AppError('Sugestão inválida', 400);
    return chave;
};

/** DEV-1-06: uma ação por vez para cada usuário e mês. */
const emFila = (usuarioId, mes, fn) => {
    const id = `${usuarioId}:${mes}`;
    const anterior = filas.get(id) ?? Promise.resolve();
    const atual = anterior.catch(() => {}).then(fn);
    filas.set(id, atual);
    return atual.finally(() => {
        if (filas.get(id) === atual) filas.delete(id);
    });
};

const chaveUnica = (usuarioId, mes, chave) => ({
    usuarioId_mesReferencia_chave: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave },
});

const acharAcao = (usuarioId, mes, chave) => prisma.insightAcao.findUnique({ where: chaveUnica(usuarioId, mes, chave) });

const criarAcao = async (usuarioId, mes, chave, tipo, status) => {
    try {
        await prisma.insightAcao.create({ data: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave, tipo, status } });
        return true;
    } catch (error) {
        if (error?.code === 'P2002') return false;
        throw error;
    }
};

const trocarStatus = async (usuarioId, mes, chave, de, para, extra = {}) => {
    const { count } = await prisma.insightAcao.updateMany({
        where: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave, status: de },
        data: { status: para, ...extra },
    });
    return count > 0;
};

const sugestaoGuardada = async (usuarioId, mes, chave) => {
    const registro = await prisma.insightMensal.findUnique({
        where: { usuarioId_mesReferencia: { usuarioId, mesReferencia: mesReferenciaDate(mes) } },
    });
    const payload = registro?.payload;
    if (!payload || payload.semDados) return null;
    return (payload.sugestoes ?? []).find((s) => s.chave === chave) ?? null;
};

const indisponivel = () => new AppError('Essa sugestão não está mais disponível', 404);
const ocupada = () => new AppError('Essa sugestão já está sendo aplicada', 409);

const garantirSemOrcamento = async (usuarioId, mes, categoriaId) => {
    const status = await budgetService.obterStatusOrcamento(usuarioId, { mes });
    if ((status.categorias ?? []).some((c) => c.categoriaId === categoriaId)) {
        throw new AppError('Essa categoria já tem orçamento neste mês', 409);
    }
};

const criarOrcamento = async (usuarioId, mes, params) => {
    await budgetService.adicionarOrcamento(usuarioId, {
        mesReferencia: `${mes}-01`,
        categoriaId: params.categoriaId,
        limiteValor: params.limiteValor,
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

/** DEV-1-15: confere se a sugestão exibida ainda pode ser aplicada com os mesmos parâmetros. */
const revalidar = async (usuarioId, mes, sugestao) => {
    const { tipo, params } = sugestao.acao;
    if (!TIPOS_COM_ACAO.has(tipo) || tipo !== sugestao.tipo) throw new AppError('Sugestão sem ação disponível', 400);
    if (!params) throw indisponivel();
    if (tipo === 'ORCAMENTO') await garantirSemOrcamento(usuarioId, mes, params.categoriaId);

    const { painel, contexto } = await calcularPainelBase(usuarioId, mes);
    if (painel.semDados) throw indisponivel();
    if (tipo === 'ORCAMENTO' && contexto?.orcamento?.some((o) => o.categoriaId === params.categoriaId)) {
        throw new AppError('Essa categoria já tem orçamento neste mês', 409);
    }
    if (tipo === 'META' && contexto?.metas?.some((m) => normalizarDescricao(m.nome).includes('reserva'))) throw indisponivel();
    if (tipo === 'LEMBRETE' && !(params.dataVencimento > todayInTimezone())) throw indisponivel();
};

const reservar = async (usuarioId, mes, chave, tipo, anterior) => {
    if (!anterior) return criarAcao(usuarioId, mes, chave, tipo, 'APLICANDO');
    if (anterior.status === 'DISPENSADA') return trocarStatus(usuarioId, mes, chave, 'DISPENSADA', 'APLICANDO', { criadoEm: new Date() });
    if (anterior.status === 'APLICANDO' && anterior.criadoEm && Date.now() - new Date(anterior.criadoEm).getTime() > RESERVA_MS) {
        const { count } = await prisma.insightAcao.updateMany({
            where: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave, status: 'APLICANDO', criadoEm: anterior.criadoEm },
            data: { criadoEm: new Date() },
        });
        return count > 0;
    }
    return false;
};

const liberar = async (usuarioId, mes, chave, anterior) => {
    try {
        if (anterior?.status === 'DISPENSADA') await trocarStatus(usuarioId, mes, chave, 'APLICANDO', 'DISPENSADA');
        else await prisma.insightAcao.deleteMany({ where: { usuarioId, mesReferencia: mesReferenciaDate(mes), chave, status: 'APLICANDO' } });
    } catch (error) {
        logger.warn(`Insights: não foi possível liberar a reserva de ${chave} (${error.message})`);
    }
};

const aplicarSugestao = async (usuarioId, { mes: mesBody, chave: chaveBody }) => {
    const mes = validarMes(mesBody);
    const chave = validarChave(chaveBody);
    if (mes !== todayInTimezone().slice(0, 7)) throw new AppError('Só é possível aplicar sugestões do mês atual', 400);

    return emFila(usuarioId, mes, async () => {
        const anterior = await acharAcao(usuarioId, mes, chave);
        if (anterior?.status === 'APLICADA') {
            return { status: 'APLICADA', tipo: anterior.tipo, referenciaId: anterior.referenciaId, jaAplicada: true };
        }

        const sugestao = await sugestaoGuardada(usuarioId, mes, chave);
        if (!sugestao?.acao) throw indisponivel();
        await revalidar(usuarioId, mes, sugestao);

        if (!(await reservar(usuarioId, mes, chave, sugestao.tipo, anterior))) throw ocupada();

        let referenciaId;
        try {
            referenciaId = await executar(usuarioId, mes, sugestao.acao);
        } catch (error) {
            await liberar(usuarioId, mes, chave, anterior);
            throw error;
        }
        await trocarStatus(usuarioId, mes, chave, 'APLICANDO', 'APLICADA', { referenciaId });
        return { status: 'APLICADA', tipo: sugestao.tipo, referenciaId, jaAplicada: false };
    });
};

const dispensarSugestao = async (usuarioId, { mes: mesBody, chave: chaveBody }) => {
    const mes = validarMes(mesBody);
    const chave = validarChave(chaveBody);

    return emFila(usuarioId, mes, async () => {
        const anterior = await acharAcao(usuarioId, mes, chave);
        if (anterior?.status === 'APLICADA') return { status: 'APLICADA', tipo: anterior.tipo, referenciaId: anterior.referenciaId };
        const reservaVencida = anterior?.status === 'APLICANDO' && anterior.criadoEm && Date.now() - new Date(anterior.criadoEm).getTime() > RESERVA_MS;
        if (anterior?.status === 'APLICANDO' && !reservaVencida) throw ocupada();

        const sugestao = await sugestaoGuardada(usuarioId, mes, chave);
        if (!sugestao) throw indisponivel();
        const tipo = sugestao.tipo ?? chave.split(':')[0];

        if (reservaVencida && !(await trocarStatus(usuarioId, mes, chave, 'APLICANDO', 'DISPENSADA'))) throw ocupada();

        if (!anterior && !(await criarAcao(usuarioId, mes, chave, tipo, 'DISPENSADA'))) {
            const atual = await acharAcao(usuarioId, mes, chave);
            if (atual?.status === 'APLICADA') return { status: 'APLICADA', tipo: atual.tipo, referenciaId: atual.referenciaId };
            if (atual?.status === 'APLICANDO') throw ocupada();
        }
        return { status: 'DISPENSADA', tipo, referenciaId: null };
    });
};

module.exports = { aplicarSugestao, dispensarSugestao, validarChave };
