const AppError = require('../utils/appError');
const notificationRepository = require('../repositories/notificationRepository');
const { categoriaDoTipo } = require('../constants/notificationCategories');
const { mapNotificacao } = require('../utils/notificationMapper');
const { emitEventSafely, EVENT_QUEUES } = require('../messaging/events');
const { emitToUser } = require('../realtime/emitters');

/** Falha ao ler a preferência não pode silenciar um aviso: na dúvida, envia. */
const estaSilenciada = async (usuarioId, tipo) => {
    try {
        const desativadas = await notificationRepository.categoriasDesativadas(usuarioId);
        return Boolean(desativadas?.includes(categoriaDoTipo(tipo)));
    } catch {
        return false;
    }
};

const listarNotificacoes = async (usuarioId, filtros = {}) => {
    const resultado = await notificationRepository.listar(usuarioId, filtros);
    return {
        notificacoes: resultado.items.map(mapNotificacao),
        total: resultado.total,
        paginas: resultado.paginas,
        pagina: resultado.pagina,
    };
};

const contarNaoLidas = async (usuarioId) => {
    const quantidade = await notificationRepository.contarNaoLidas(usuarioId);
    return { quantidade };
};

const marcarComoLida = async (usuarioId, notificacaoId) => {
    const notificacao = await notificationRepository.buscarPorId(notificacaoId, usuarioId);
    if (!notificacao) {
        throw new AppError('Notificação não encontrada', 404);
    }

    if (notificacao.lida) {
        return mapNotificacao(notificacao);
    }

    const atualizada = await notificationRepository.marcarComoLida(notificacaoId, usuarioId);
    if (!atualizada) {
        throw new AppError('Notificação não encontrada', 404);
    }

    emitToUser(usuarioId, 'notification:read', { ids: [notificacaoId] });
    return mapNotificacao(atualizada);
};

const marcarTodasLidas = async (usuarioId) => {
    const resultado = await notificationRepository.marcarTodasLidas(usuarioId);
    emitToUser(usuarioId, 'notification:read', { todas: true });
    return { quantidadeMarcada: resultado.count };
};

const criarNotificacao = async (
    usuarioId,
    { tipo, titulo, mensagem, linkAcao = '/budget', metadados = null }
) => {
    if (await estaSilenciada(usuarioId, tipo)) return null;

    const notificacao = await notificationRepository.criar({
        usuarioId,
        tipo,
        titulo,
        mensagem,
        linkAcao,
        metadados,
    });

    if (notificacao) {
        emitEventSafely(EVENT_QUEUES.NOTIFICATION, { usuarioId, notificacao: mapNotificacao(notificacao) });
    }

    return notificacao;
};

const verificarNotificacaoDuplicada = async (usuarioId, tipo, metadados) => {
    if (!metadados?.categoriaId || !metadados?.mesReferencia) return null;
    return notificationRepository.buscarDuplicadaOrcamento(
        usuarioId,
        tipo,
        metadados.categoriaId,
        metadados.mesReferencia
    );
};

const verificarNotificacaoDuplicadaLembrete = async (usuarioId, tipo, metadados) => {
    if (!metadados?.lembreteId || !metadados?.dataAlerta) return null;
    return notificationRepository.buscarDuplicadaLembrete(
        usuarioId,
        tipo,
        metadados.lembreteId,
        metadados.dataAlerta
    );
};

const verificarNotificacaoDuplicadaDivida = async (usuarioId, tipo, metadados) => {
    if (!metadados?.dividaId || !metadados?.dataAlerta) return null;
    return notificationRepository.buscarDuplicadaDivida(
        usuarioId,
        tipo,
        metadados.dividaId,
        metadados.dataAlerta
    );
};

module.exports = {
    listarNotificacoes,
    contarNaoLidas,
    marcarComoLida,
    marcarTodasLidas,
    criarNotificacao,
    verificarNotificacaoDuplicada,
    verificarNotificacaoDuplicadaLembrete,
    verificarNotificacaoDuplicadaDivida,
};
