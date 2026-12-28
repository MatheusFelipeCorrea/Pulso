const prisma = require('../../config/database');
const moduloService = require('./moduloService');
const { calcularElo } = require('./eloService');
const { hojeSp, diaParaDate } = require('./diaSaoPaulo');

const TAMANHO_DO_TOPO = 10;
const DIAS_DA_SEMANA = 7;

/** Só entra no ranking quem está com a gamificação ligada e não saiu dele (sem configuração = entra). */
const PARTICIPANTE = {
    OR: [{ configuracoes: { is: null } }, { configuracoes: { is: { gamificacaoAtiva: true, participaRanking: true } } }],
};

/** "Matheus Felipe Correa" → "Matheus C." — o ranking nunca expõe nome completo, foto, e-mail ou id. */
const nomePublico = (nome) => {
    const partes = String(nome ?? '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return 'Usuário Pulso';
    if (partes.length === 1) return partes[0];
    return `${partes[0]} ${partes[partes.length - 1][0].toUpperCase()}.`;
};

/** Posições com empate dividem o lugar (1, 2, 2, 4). `linhas` já vêm em ordem decrescente de `xp`. */
const comPosicoes = (linhas) => {
    let anterior = null;
    let posicao = 0;
    return linhas.map((linha, i) => {
        if (linha.xp !== anterior) {
            posicao = i + 1;
            anterior = linha.xp;
        }
        return { ...linha, posicao };
    });
};

const inicioDaSemana = () => new Date(diaParaDate(hojeSp()).getTime() - (DIAS_DA_SEMANA - 1) * 86400000);

/** Top por XP acumulado + posição de quem pediu. */
const rankingGeral = async (usuarioId) => {
    const filtro = { xp: { gt: 0 }, usuario: PARTICIPANTE };
    const [topo, meu, participantes] = await Promise.all([
        prisma.sequencia.findMany({
            where: filtro,
            orderBy: [{ xp: 'desc' }, { atualizadoEm: 'asc' }],
            take: TAMANHO_DO_TOPO,
            select: { usuarioId: true, xp: true, usuario: { select: { nome: true } } },
        }),
        prisma.sequencia.findUnique({ where: { usuarioId }, select: { xp: true } }),
        prisma.sequencia.count({ where: filtro }),
    ]);

    const meuXp = meu?.xp ?? 0;
    const acima = meuXp > 0 ? await prisma.sequencia.count({ where: { ...filtro, xp: { gt: meuXp } } }) : null;

    return {
        linhas: topo.map((s) => ({ usuarioId: s.usuarioId, xp: s.xp, xpTotal: s.xp, usuario: s.usuario })),
        meuXp,
        meuXpTotal: meuXp,
        minhaPosicao: acima === null ? null : acima + 1,
        participantes,
    };
};

/** Top por XP ganho nos últimos 7 dias (hoje incluso) + posição de quem pediu. */
const rankingDaSemana = async (usuarioId) => {
    const where = { dia: { gte: inicioDaSemana() }, usuario: PARTICIPANTE };
    const somas = await prisma.eventoXp.groupBy({
        by: ['usuarioId'],
        where,
        _sum: { xp: true },
    });

    const ordenadas = somas
        .map((s) => ({ usuarioId: s.usuarioId, xp: s._sum.xp ?? 0 }))
        .filter((s) => s.xp > 0)
        .sort((a, b) => b.xp - a.xp);
    const topo = ordenadas.slice(0, TAMANHO_DO_TOPO);
    const ids = topo.map((s) => s.usuarioId);

    const [usuarios, sequencias, minhaSequencia] = await Promise.all([
        ids.length
            ? prisma.usuario.findMany({ where: { id: { in: ids } }, select: { id: true, nome: true } })
            : [],
        ids.length ? prisma.sequencia.findMany({ where: { usuarioId: { in: ids } }, select: { usuarioId: true, xp: true } }) : [],
        prisma.sequencia.findUnique({ where: { usuarioId }, select: { xp: true } }),
    ]);
    const porId = new Map(usuarios.map((u) => [u.id, u]));
    const totalPorId = new Map(sequencias.map((s) => [s.usuarioId, s.xp]));

    const meu = ordenadas.find((s) => s.usuarioId === usuarioId);
    return {
        linhas: topo.map((s) => ({
            usuarioId: s.usuarioId,
            xp: s.xp,
            xpTotal: totalPorId.get(s.usuarioId) ?? 0,
            usuario: porId.get(s.usuarioId) ?? null,
        })),
        meuXp: meu?.xp ?? 0,
        meuXpTotal: minhaSequencia?.xp ?? 0,
        minhaPosicao: meu ? ordenadas.filter((s) => s.xp > meu.xp).length + 1 : null,
        participantes: ordenadas.length,
    };
};

/**
 * Ranking brasileiro do Pulso (`periodo` = `semana` | `geral`). Mostra o topo e onde o usuário está.
 * Quem desliga a gamificação sai do ranking (e não vê o ranking).
 */
const obterRanking = async (usuarioId, { periodo = 'semana' } = {}) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return { ativa: false };

    const dados = periodo === 'geral' ? await rankingGeral(usuarioId) : await rankingDaSemana(usuarioId);

    const config = await prisma.configuracaoUsuario.findUnique({
        where: { usuarioId },
        select: { participaRanking: true },
    });
    const participa = config?.participaRanking !== false;

    const topo = comPosicoes(dados.linhas).map((l) => ({
        posicao: l.posicao,
        nome: nomePublico(l.usuario?.nome),
        xp: l.xp,
        elo: calcularElo(l.xpTotal),
        voce: l.usuarioId === usuarioId,
    }));

    return {
        ativa: true,
        periodo: periodo === 'geral' ? 'geral' : 'semana',
        participantes: dados.participantes,
        participa,
        topo,
        voce: {
            posicao: participa ? dados.minhaPosicao : null,
            xp: dados.meuXp,
            elo: calcularElo(dados.meuXpTotal),
            noTopo: topo.some((l) => l.voce),
        },
    };
};

module.exports = {
    nomePublico,
    comPosicoes,
    obterRanking,
};
