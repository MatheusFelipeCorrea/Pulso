const prisma = require('../config/database');
const notificationService = require('./notificationService');
const moduloService = require('./gamification/moduloService');
const xpService = require('./gamification/xpService');
const { CONQUISTAS } = require('./gamification/achievementsCatalog');

// PULSO-TASK-257: o catálogo de 3 itens virou o de 76 em `gamification/achievementsCatalog.js`.
/* const CONQUISTAS_CATALOGO = [
    {
        codigo: 'PRIMEIRA_TRANSACAO',
        nome: 'Primeiro passo',
        descricao: 'Registrou a primeira transação no Pulso',
        icone: 'receipt',
        recompensaXp: 10,
        criterio: { tipo: 'TRANSACOES', min: 1 },
    },
    {
        codigo: 'STREAK_7',
        nome: '7 dias seguidos',
        descricao: 'Registrou transações por 7 dias consecutivos',
        icone: 'flame',
        recompensaXp: 25,
        criterio: { tipo: 'STREAK', min: 7 },
    },
    {
        codigo: 'PRIMEIRA_META',
        nome: 'Sonhador',
        descricao: 'Criou sua primeira meta financeira',
        icone: 'target',
        recompensaXp: 15,
        criterio: { tipo: 'METAS', min: 1 },
    },
]; */

let catalogoGarantido = null;

/** Grava o catálogo (upsert por código) uma vez por processo; falhou, tenta de novo na próxima. */
const garantirCatalogoConquistas = () => {
    catalogoGarantido ??= (async () => {
        for (const item of CONQUISTAS) {
            const { codigo, ...dados } = item;
            await prisma.conquista.upsert({ where: { codigo }, create: item, update: dados });
        }
    })().catch((error) => {
        catalogoGarantido = null;
        throw error;
    });
    return catalogoGarantido;
};

/**
 * Desbloqueia por código: grava, dá o XP e notifica. `notificar: false` + `silencioso` servem à
 * sincronização retroativa, que manda um resumo só. Já desbloqueada = `null`.
 */
const desbloquearConquista = async (usuarioId, codigo, { notificar = true, silencioso = false } = {}) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return null;

    await garantirCatalogoConquistas();

    const conquista = await prisma.conquista.findUnique({ where: { codigo } });
    if (!conquista) return null;

    const existente = await prisma.conquistaUsuario.findUnique({
        where: {
            usuarioId_conquistaId: { usuarioId, conquistaId: conquista.id },
        },
    });
    if (existente) return null;

    try {
        await prisma.conquistaUsuario.create({
            data: { usuarioId, conquistaId: conquista.id },
        });
    } catch (error) {
        if (error?.code === 'P2002') return null;
        throw error;
    }

    // PULSO-TASK-254: XP direto, sem histórico nem idempotência — substituído pelo concederXp.
    // await prisma.sequencia.updateMany({
    //     where: { usuarioId },
    //     data: { xp: { increment: conquista.recompensaXp } },
    // });
    await xpService.concederXp(usuarioId, {
        origem: 'CONQUISTA',
        xp: conquista.recompensaXp,
        referenciaId: conquista.id,
        descricao: `Conquista: ${conquista.nome}`,
        ...(silencioso && { silencioso: true }),
    });

    if (!notificar) return conquista;

    await notificationService.criarNotificacao(usuarioId, {
        tipo: 'CONQUISTA',
        titulo: 'Conquista',
        mensagem: `Nova conquista: ${conquista.nome}!`,
        linkAcao: '/achievements',
        metadados: { conquistaCodigo: codigo, conquistaId: conquista.id },
    });

    return conquista;
};

const notificarStreak = async (usuarioId, sequenciaAtual, anterior) => {
    if (sequenciaAtual <= 1 || sequenciaAtual === anterior) return;

    const marcos = [3, 7, 14, 30];
    const atingiuMarco = marcos.find((m) => sequenciaAtual >= m && anterior < m);
    if (!atingiuMarco) return;

    await notificationService.criarNotificacao(usuarioId, {
        tipo: 'STREAK',
        titulo: 'Streak',
        mensagem: `${sequenciaAtual} dias seguidos! Continue assim!`,
        // linkAcao: '/transactions', // PULSO-EPIC-019: o streak agora vive na tela de Gamificação
        linkAcao: '/achievements',
        metadados: { sequenciaAtual, marco: atingiuMarco },
    });
};

// PULSO-TASK-258: as conquistas saíram daqui para o avaliador (`gamification/conquistasService`);
// sobra o aviso de marco de streak.
const processarAposTransacao = async (usuarioId, sequenciaAntes, sequenciaDepois) => {
    // const totalTransacoes = await prisma.transacao.count({ where: { usuarioId } });
    // if (totalTransacoes === 1) {
    //     await desbloquearConquista(usuarioId, 'PRIMEIRA_TRANSACAO');
    // }
    //
    // if (sequenciaDepois >= 7) {
    //     await desbloquearConquista(usuarioId, 'STREAK_7');
    // }

    await notificarStreak(usuarioId, sequenciaDepois, sequenciaAntes);
};

// PULSO-TASK-258: PRIMEIRA_META agora vem do evento `META` no avaliador.
const processarAposCriarMeta = async () => {
    // const total = await prisma.meta.count({ where: { usuarioId } });
    // if (total === 1) {
    //     await desbloquearConquista(usuarioId, 'PRIMEIRA_META');
    // }
};

module.exports = {
    garantirCatalogoConquistas,
    desbloquearConquista,
    processarAposTransacao,
    processarAposCriarMeta,
    notificarStreak,
};
