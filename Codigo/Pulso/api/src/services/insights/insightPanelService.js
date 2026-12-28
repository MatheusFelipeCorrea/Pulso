const prisma = require('../../config/database');
const AppError = require('../../utils/appError');
const { todayInTimezone } = require('../../utils/dateTimezone');
const { gerarPainel, VERSAO_PAYLOAD } = require('./insightGenerationService');
const { deslocarMes } = require('./insightDates');

/**
 * Painel de Insights guardado por usuário e mês (PULSO-FEAT-074). Primeiro acesso gera; regenerar
 * sobrescreve, sem limite mensal (RN-126). Só o freio de rate limit da rota segura o spam.
 */

const MESES_PARA_TRAS = 12;
const emAndamento = new Map();

const mesReferenciaDate = (mes) => new Date(`${mes}-01T00:00:00.000Z`);

const validarMes = (mes, hoje = todayInTimezone()) => {
    const atual = hoje.slice(0, 7);
    const alvo = mes ?? atual;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(alvo)) throw new AppError('Mês inválido. Use YYYY-MM', 400);
    if (alvo > atual) throw new AppError('Não há insights para meses futuros', 400);
    if (alvo < deslocarMes(atual, -MESES_PARA_TRAS)) {
        throw new AppError(`Só é possível consultar os últimos ${MESES_PARA_TRAS} meses`, 400);
    }
    return alvo;
};

const statusDasAcoes = async (usuarioId, mes) => {
    const acoes = await prisma.insightAcao.findMany({
        where: { usuarioId, mesReferencia: mesReferenciaDate(mes) },
        select: { chave: true, status: true, referenciaId: true },
    });
    return new Map(acoes.map((a) => [a.chave, a]));
};

const montarResposta = async (usuarioId, mes, registro) => {
    const payload = registro.payload;
    if (payload.semDados) {
        return { ...payload, geradoPor: registro.geradoPor, atualizadoEm: registro.atualizadoEm.toISOString() };
    }
    const acoes = await statusDasAcoes(usuarioId, mes);
    const sugestoes = (payload.sugestoes ?? []).map((sugestao) => {
        const registroAcao = acoes.get(sugestao.chave);
        const feita = registroAcao?.status === 'APLICANDO' ? null : registroAcao;
        return { ...sugestao, status: feita?.status ?? 'PENDENTE', referenciaId: feita?.referenciaId ?? null };
    });
    return {
        ...payload,
        sugestoes,
        geradoPor: registro.geradoPor,
        atualizadoEm: registro.atualizadoEm.toISOString(),
    };
};

const gerarESalvar = async (usuarioId, mes) => {
    const chave = `${usuarioId}:${mes}`;
    if (emAndamento.has(chave)) return emAndamento.get(chave);

    const tarefa = (async () => {
        const { painel, geradoPor, provedor, modelo } = await gerarPainel(usuarioId, mes);
        return prisma.insightMensal.upsert({
            where: { usuarioId_mesReferencia: { usuarioId, mesReferencia: mesReferenciaDate(mes) } },
            create: { usuarioId, mesReferencia: mesReferenciaDate(mes), payload: painel, geradoPor, provedor, modelo },
            update: { payload: painel, geradoPor, provedor, modelo },
        });
    })().finally(() => emAndamento.delete(chave));

    emAndamento.set(chave, tarefa);
    return tarefa;
};

const obterPainel = async (usuarioId, mesQuery) => {
    const mes = validarMes(mesQuery);
    const existente = await prisma.insightMensal.findUnique({
        where: { usuarioId_mesReferencia: { usuarioId, mesReferencia: mesReferenciaDate(mes) } },
    });
    // Mês sem movimento pode ter ganhado dados depois do primeiro acesso: reavalia.
    // Painel antigo (sem o recorte de renda e destinos) também é refeito no próximo acesso.
    // DEV-1-07: painel gerado durante o mês é refeito depois que o mês fecha.
    const virouOMes = Boolean(existente?.payload?.mesAtual) && mes !== todayInTimezone().slice(0, 7);
    if (existente && !existente.payload?.semDados && !virouOMes && existente.payload?.versao === VERSAO_PAYLOAD) {
        return montarResposta(usuarioId, mes, existente);
    }
    const registro = await gerarESalvar(usuarioId, mes);
    return montarResposta(usuarioId, mes, registro);
};

const regenerarPainel = async (usuarioId, mesBody) => {
    const mes = validarMes(mesBody);
    const registro = await gerarESalvar(usuarioId, mes);
    return montarResposta(usuarioId, mes, registro);
};

module.exports = { obterPainel, regenerarPainel, gerarESalvar, validarMes, mesReferenciaDate, MESES_PARA_TRAS };
