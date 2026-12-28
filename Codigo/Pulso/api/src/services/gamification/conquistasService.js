const prisma = require('../../config/database');
const logger = require('../../utils/logger');
const notificationService = require('../notificationService');
const gamificationService = require('../gamificationService');
const moduloService = require('./moduloService');
const avaliador = require('./achievementEvaluator');
const { CONQUISTAS, CATEGORIAS } = require('./achievementsCatalog');
const { hojeSp } = require('./diaSaoPaulo');

const TAMANHO_LOTE = 100;

const desbloqueadasDoUsuario = async (usuarioId) => {
    const linhas = await prisma.conquistaUsuario.findMany({
        where: { usuarioId },
        select: { desbloqueadaEm: true, conquista: { select: { codigo: true } } },
    });
    return new Map(linhas.map((l) => [l.conquista.codigo, l.desbloqueadaEm]));
};

// Elo por último: o XP das conquistas desbloqueadas na mesma rodada pode subir o elo.
const ordemDeAvaliacao = (lista) =>
    [...lista].sort((a, b) => Number(a.criterio.tipo === 'ELO') - Number(b.criterio.tipo === 'ELO'));

const jaSincronizado = async (usuarioId) => {
    const sequencia = await prisma.sequencia.findUnique({
        where: { usuarioId },
        select: { conquistasSincronizadasEm: true },
    });
    return Boolean(sequencia?.conquistasSincronizadasEm);
};

/** Avalia as conquistas bloqueadas que escutam `evento` e desbloqueia as cumpridas. Devolve os códigos novos. */
const avaliarEDesbloquear = async (usuarioId, evento, { notificar = true } = {}) => {
    await gamificationService.garantirCatalogoConquistas();
    const desbloqueadas = await desbloqueadasDoUsuario(usuarioId);
    const pendentes = ordemDeAvaliacao(
        CONQUISTAS.filter((c) => !desbloqueadas.has(c.codigo) && avaliador.escuta(c.criterio, evento))
    );
    if (!pendentes.length) return [];

    const ctx = avaliador.criarContexto(usuarioId, { evento });
    const novas = [];
    for (const conquista of pendentes) {
        const { atingido } = await avaliador.avaliarCriterio(ctx, conquista.criterio);
        if (!atingido) continue;
        const opcoes = notificar ? {} : { notificar: false, silencioso: true };
        if (await gamificationService.desbloquearConquista(usuarioId, conquista.codigo, opcoes)) {
            novas.push(conquista.codigo);
        }
    }
    return novas;
};

const mensagemResumo = (codigos) => {
    if (codigos.length === 1) {
        const conquista = CONQUISTAS.find((c) => c.codigo === codigos[0]);
        return `Nova conquista: ${conquista.nome}!`;
    }
    return `Você já tinha ${codigos.length} conquistas! Veja todas na tela de Gamificação.`;
};

/**
 * Sincronização retroativa (RN da PULSO-TASK-258): desbloqueia o que o histórico já cumpre, dá o
 * XP sem avisos individuais e manda uma notificação de resumo. Roda uma vez por usuário.
 */
const sincronizar = async (usuarioId) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return [];

    const novas = await avaliarEDesbloquear(usuarioId, 'TUDO', { notificar: false });
    const agora = new Date();
    await prisma.sequencia.upsert({
        where: { usuarioId },
        create: { usuarioId, conquistasSincronizadasEm: agora },
        update: { conquistasSincronizadasEm: agora },
    });

    if (novas.length) {
        await notificationService.criarNotificacao(usuarioId, {
            tipo: 'CONQUISTA',
            titulo: 'Conquistas',
            mensagem: mensagemResumo(novas),
            linkAcao: '/achievements',
            metadados: { sincronizacao: true, codigos: novas },
        });
    }
    return novas;
};

const sincronizando = new Map();

/**
 * Uma sincronização por usuário de cada vez: as chamadas paralelas da tela dividiam as conquistas
 * entre si e cada uma mandava o seu resumo ("Você já tinha 6", "... 7", "... 6").
 */
const sincronizarConquistas = (usuarioId) => {
    if (!sincronizando.has(usuarioId)) {
        sincronizando.set(
            usuarioId,
            sincronizar(usuarioId).finally(() => sincronizando.delete(usuarioId))
        );
    }
    return sincronizando.get(usuarioId);
};

/** Sincroniza na primeira vez; depois não faz nada. */
const garantirSincronizado = async (usuarioId) => {
    if (await jaSincronizado(usuarioId)) return [];
    return sincronizarConquistas(usuarioId);
};

/**
 * Ponto de entrada dos ganchos (transação, meta, quiz…). Antes da primeira sincronização, o
 * evento vira a sincronização: o histórico inteiro entra num resumo só, sem enxurrada.
 */
const avaliarEvento = async (usuarioId, evento) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return [];
    if (!(await jaSincronizado(usuarioId))) return sincronizarConquistas(usuarioId);
    return avaliarEDesbloquear(usuarioId, evento);
};

/** Catálogo com status e progresso do usuário (`GET /api/gamification/conquistas`). */
const listarConquistas = async (usuarioId) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return { ativa: false };
    await garantirSincronizado(usuarioId);

    const desbloqueadas = await desbloqueadasDoUsuario(usuarioId);
    const ctx = avaliador.criarContexto(usuarioId, { evento: 'TUDO' });

    const itens = [];
    for (const c of CONQUISTAS) {
        const desbloqueadaEm = desbloqueadas.get(c.codigo);
        const progresso = desbloqueadaEm ? null : await avaliador.avaliarCriterio(ctx, c.criterio);
        itens.push({
            codigo: c.codigo,
            nome: c.nome,
            descricao: c.descricao,
            categoria: c.categoria,
            raridade: c.raridade,
            icone: c.icone,
            recompensaXp: c.recompensaXp,
            ordem: c.ordem,
            desbloqueada: Boolean(desbloqueadaEm),
            desbloqueadaEm: desbloqueadaEm ? desbloqueadaEm.toISOString() : null,
            progresso: progresso ? { atual: progresso.atual, alvo: progresso.alvo } : null,
        });
    }

    return {
        ativa: true,
        total: itens.length,
        desbloqueadas: itens.filter((i) => i.desbloqueada).length,
        categorias: CATEGORIAS.map((categoria) => ({
            categoria,
            total: itens.filter((i) => i.categoria === categoria).length,
            desbloqueadas: itens.filter((i) => i.categoria === categoria && i.desbloqueada).length,
        })),
        conquistas: itens,
    };
};

/**
 * Job diário: usuários com o módulo ligado, em lotes. Quem nunca sincronizou é sincronizado; os
 * demais reavaliam os critérios diários e, no dia 1, os de mês fechado. Idempotente.
 */
const executarJobDiario = async ({ hoje = hojeSp() } = {}) => {
    const eventos = hoje.endsWith('-01') ? ['DIARIO', 'MENSAL'] : ['DIARIO'];
    const resumo = { usuarios: 0, sincronizados: 0, desbloqueadas: 0, falhas: 0 };
    let cursor;

    for (;;) {
        const usuarios = await prisma.usuario.findMany({
            where: { OR: [{ configuracoes: null }, { configuracoes: { gamificacaoAtiva: true } }] },
            select: { id: true, sequencia: { select: { conquistasSincronizadasEm: true } } },
            orderBy: { id: 'asc' },
            take: TAMANHO_LOTE,
            ...(cursor && { cursor: { id: cursor }, skip: 1 }),
        });
        if (!usuarios.length) break;

        for (const usuario of usuarios) {
            resumo.usuarios += 1;
            try {
                if (!usuario.sequencia?.conquistasSincronizadasEm) {
                    resumo.desbloqueadas += (await sincronizarConquistas(usuario.id)).length;
                    resumo.sincronizados += 1;
                    continue;
                }
                for (const evento of eventos) {
                    resumo.desbloqueadas += (await avaliarEDesbloquear(usuario.id, evento)).length;
                }
            } catch (error) {
                resumo.falhas += 1;
                logger.error(`[gamificacao] job diário falhou para ${usuario.id}: ${error?.message ?? error}`);
            }
        }

        cursor = usuarios.at(-1).id;
        if (usuarios.length < TAMANHO_LOTE) break;
    }

    return resumo;
};

module.exports = {
    avaliarEvento,
    sincronizarConquistas,
    garantirSincronizado,
    listarConquistas,
    executarJobDiario,
};
