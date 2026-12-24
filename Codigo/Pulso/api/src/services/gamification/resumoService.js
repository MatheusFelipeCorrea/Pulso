const prisma = require('../../config/database');
const { addDays } = require('../../utils/dateTimezone');
const moduloService = require('./moduloService');
const conquistasService = require('./conquistasService');
const challengeService = require('./challengeService');
const logger = require('../../utils/logger');
const { streakAtual } = require('./streakService');
const { calcularElo } = require('./eloService');
const { hojeSp, diaParaDate, dateParaDia } = require('./diaSaoPaulo');

const LIMITE_HISTORICO = 200;

const mapConquistaRecente = ({ conquista, desbloqueadaEm }) => ({
    codigo: conquista.codigo,
    nome: conquista.nome,
    icone: conquista.icone,
    raridade: conquista.raridade,
    desbloqueadaEm: desbloqueadaEm.toISOString(),
});

/** Falha ao montar o desafio não derruba o resumo: a tela mostra o resto. */
const desafioDoMes = async (usuarioId) => {
    try {
        return await challengeService.obterDesafioAtual(usuarioId);
    } catch (error) {
        logger.error(`[gamificacao] desafio do mês falhou para ${usuarioId}: ${error?.message ?? error}`);
        return null;
    }
};

/**
 * Tudo o que a tela `/achievements` mostra de uma vez (contrato da PULSO-FEAT-103).
 * `quizHoje` e `dica` ficam `null` até a tela (FEAT-107); o desafio mensal nasce no primeiro acesso do mês.
 */
const obterResumo = async (usuarioId) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return { ativa: false };
    await conquistasService.garantirSincronizado(usuarioId);

    const [sequencia, desbloqueadas, total, recentes] = await Promise.all([
        prisma.sequencia.findUnique({ where: { usuarioId } }),
        prisma.conquistaUsuario.count({ where: { usuarioId } }),
        prisma.conquista.count(),
        prisma.conquistaUsuario.findMany({
            where: { usuarioId },
            orderBy: { desbloqueadaEm: 'desc' },
            take: 5,
            include: { conquista: { select: { codigo: true, nome: true, icone: true, raridade: true } } },
        }),
    ]);

    const xpTotal = sequencia?.xp ?? 0;
    const desafio = await desafioDoMes(usuarioId);

    return {
        ativa: true,
        streak: streakAtual(sequencia),
        xp: { total: xpTotal, elo: calcularElo(xpTotal) },
        conquistas: { desbloqueadas, total, recentes: recentes.map(mapConquistaRecente) },
        desafio,
        quizHoje: null,
        dica: null,
    };
};

/** Ganhos de XP dos últimos `dias` (hoje incluso), mais recentes primeiro. */
const listarHistorico = async (usuarioId, { dias = 7 } = {}) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) {
        return { dias, totalXp: 0, eventos: [] };
    }

    const desde = addDays(hojeSp(), -(dias - 1)).toISOString().slice(0, 10);
    const eventos = await prisma.eventoXp.findMany({
        where: { usuarioId, dia: { gte: diaParaDate(desde) } },
        orderBy: { criadoEm: 'desc' },
        take: LIMITE_HISTORICO,
    });

    return {
        dias,
        totalXp: eventos.reduce((soma, e) => soma + e.xp, 0),
        eventos: eventos.map((e) => ({
            id: e.id,
            origem: e.origem,
            descricao: e.descricao,
            xp: e.xp,
            dia: dateParaDia(e.dia),
            criadoEm: e.criadoEm.toISOString(),
        })),
    };
};

const obterPreferencias = async (usuarioId) => ({
    ativa: await moduloService.gamificacaoAtiva(usuarioId),
});

/** Ligar pela primeira vez sincroniza as conquistas que o histórico já cumpre (resumo único). */
const atualizarPreferencias = async (usuarioId, { ativa }) => {
    const resultado = await moduloService.definirAtiva(usuarioId, ativa);
    if (ativa) await conquistasService.garantirSincronizado(usuarioId);
    return resultado;
};

module.exports = {
    obterResumo,
    listarHistorico,
    obterPreferencias,
    atualizarPreferencias,
};
