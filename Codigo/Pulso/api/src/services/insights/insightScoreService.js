const prisma = require('../../config/database');
const { todayInTimezone, formatDateOnly, startOfDayInTimezone, endOfDayInTimezone } = require('../../utils/dateTimezone');
const { montarContexto } = require('./insightContextService');
const { calcularScore } = require('./insightAnalysis');

/** Score diário (RN-127, PULSO-FEAT-072): um registro por dia em `historico_score`. */

const DIAS_PADRAO = 30;
const DIAS_MAXIMO = 90;

/** Calcula o score do mês corrente e grava (ou atualiza) o registro de hoje. */
const registrarScoreDoDia = async (usuarioId, { hoje = todayInTimezone() } = {}) => {
    const contexto = await montarContexto(usuarioId, hoje.slice(0, 7), { hoje });
    if (!contexto.temDados) return null;

    const resultado = calcularScore(contexto);
    const detalhes = { label: resultado.label, checklist: resultado.checklist };
    const dia = { gte: startOfDayInTimezone(hoje), lte: endOfDayInTimezone(hoje) };

    const existente = await prisma.historicoScore.findFirst({ where: { usuarioId, criadoEm: dia }, select: { id: true } });
    if (existente) {
        return prisma.historicoScore.update({ where: { id: existente.id }, data: { score: resultado.score, detalhes } });
    }
    return prisma.historicoScore.create({ data: { usuarioId, score: resultado.score, detalhes } });
};

/** Série dos últimos `dias` dias: um ponto por dia (o último registrado nele). */
const historicoDoScore = async (usuarioId, dias = DIAS_PADRAO, { hoje = todayInTimezone() } = {}) => {
    const janela = Math.min(Math.max(Number(dias) || DIAS_PADRAO, 1), DIAS_MAXIMO);
    const inicio = new Date(startOfDayInTimezone(hoje).getTime() - (janela - 1) * 86400000);
    const registros = await prisma.historicoScore.findMany({
        where: { usuarioId, criadoEm: { gte: inicio } },
        orderBy: { criadoEm: 'asc' },
        select: { score: true, criadoEm: true },
    });
    const porDia = new Map(registros.map((r) => [formatDateOnly(r.criadoEm), r.score]));
    return [...porDia.entries()].map(([data, score]) => ({ data, score }));
};

module.exports = { registrarScoreDoDia, historicoDoScore, DIAS_PADRAO, DIAS_MAXIMO };
