const prisma = require('../config/database');
const logger = require('../utils/logger');
const { emitEvent, EVENT_QUEUES } = require('../messaging/events');
const { todayInTimezone, startOfDayInTimezone } = require('../utils/dateTimezone');
const { deslocarMes } = require('../services/insights/insightDates');
const { registrarScoreDoDia } = require('../services/insights/insightScoreService');
const { somarDias, diaDaSemana } = require('../services/insights/insightWeeklyService');

const TAMANHO_LOTE = 200;
const DIAS_ATIVIDADE_SCORE = 90;

/** Percorre em lotes quem tem transação a partir de `desde` e chama `fn(usuarioId)`; erros não interrompem. */
const paraCadaUsuarioAtivo = async (desde, fn) => {
    const resumo = { usuarios: 0, falhas: 0 };
    let cursor;
    for (;;) {
        const usuarios = await prisma.usuario.findMany({
            where: { transacoes: { some: { data: { gte: desde } } } },
            select: { id: true },
            orderBy: { id: 'asc' },
            take: TAMANHO_LOTE,
            ...(cursor && { cursor: { id: cursor }, skip: 1 }),
        });
        if (!usuarios.length) break;
        for (const { id } of usuarios) {
            resumo.usuarios += 1;
            try {
                await fn(id);
            } catch (error) {
                resumo.falhas += 1;
                logger.warn(`Job de insights falhou para um usuário: ${error.message}`);
            }
        }
        cursor = usuarios[usuarios.length - 1].id;
        if (usuarios.length < TAMANHO_LOTE) break;
    }
    return resumo;
};

/** Dia 1: gera o painel do mês que fechou, pela fila `event.ai-insights` (RN-125). */
const runInsightsMonthlyJob = async ({ hoje = todayInTimezone(), forcar = false } = {}) => {
    if (!forcar && !hoje.endsWith('-01')) return { ignorado: true, motivo: 'fora do dia 1' };
    const mes = deslocarMes(hoje.slice(0, 7), -1);
    const resumo = await paraCadaUsuarioAtivo(startOfDayInTimezone(`${mes}-01`), (usuarioId) =>
        emitEvent(EVENT_QUEUES.AI_INSIGHTS, { usuarioId, tipo: 'MENSAL', mes })
    );
    logger.info(`🤖 Job insights mensal (${mes}): ${resumo.usuarios} usuário(s), ${resumo.falhas} falha(s)`);
    return { mes, ...resumo };
};

/** Todo dia: grava o score de cada usuário ativo em `historico_score` (RN-127). */
const runInsightsScoreDailyJob = async ({ hoje = todayInTimezone() } = {}) => {
    const desde = startOfDayInTimezone(somarDias(hoje, -DIAS_ATIVIDADE_SCORE));
    const resumo = await paraCadaUsuarioAtivo(desde, (usuarioId) => registrarScoreDoDia(usuarioId, { hoje }));
    logger.info(`📈 Job score diário: ${resumo.usuarios} usuário(s), ${resumo.falhas} falha(s)`);
    return resumo;
};

/** Segunda-feira: resumo da semana por notificação, só para quem teve movimento (RN-187). */
const runInsightsWeeklyJob = async ({ hoje = todayInTimezone(), forcar = false } = {}) => {
    if (!forcar && diaDaSemana(hoje) !== 1) return { ignorado: true, motivo: 'fora da segunda-feira' };
    const resumo = await paraCadaUsuarioAtivo(startOfDayInTimezone(somarDias(hoje, -7)), (usuarioId) =>
        emitEvent(EVENT_QUEUES.AI_INSIGHTS, { usuarioId, tipo: 'SEMANAL', hoje })
    );
    logger.info(`🗓️ Job resumo semanal: ${resumo.usuarios} usuário(s), ${resumo.falhas} falha(s)`);
    return resumo;
};

module.exports = { runInsightsMonthlyJob, runInsightsScoreDailyJob, runInsightsWeeklyJob, paraCadaUsuarioAtivo };
