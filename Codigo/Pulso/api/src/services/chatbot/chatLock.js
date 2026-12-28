const AppError = require('../../utils/appError');
const logger = require('../../utils/logger');
const chatConversationService = require('./chatConversationService');

/**
 * Trava das ações sobre uma mensagem do chat (DEV-1-02). A trava em memória entra antes da leitura
 * e a reserva no banco é condicional, então confirmar, descartar e desfazer não se atropelam.
 */

const RESERVA_MS = 2 * 60 * 1000;
const emUso = new Set();

const semReserva = (metadados) => {
    const { reserva, ...resto } = metadados ?? {};
    return resto;
};

const reservaAtiva = (metadados, agora = Date.now()) =>
    Boolean(metadados?.reserva) && agora - new Date(metadados.reserva).getTime() < RESERVA_MS;

/**
 * Executa `fn(mensagem, reservar)` com a mensagem travada. `reservar()` grava a reserva no banco
 * antes de qualquer escrita financeira; a gravação final dos metadados libera a reserva.
 */
const comMensagemTravada = async (usuarioId, { conversaId, mensagemId }, mensagemOcupada, fn) => {
    const chave = `${usuarioId}:${mensagemId}`;
    if (emUso.has(chave)) throw new AppError(mensagemOcupada, 409);
    emUso.add(chave);
    let reservada = null;
    let escritaIniciada = false;
    try {
        const lida = await chatConversationService.buscarMensagemDoAssistente(usuarioId, conversaId, mensagemId);
        if (reservaAtiva(lida.metadados)) throw new AppError(mensagemOcupada, 409);
        const mensagem = lida.metadados ? { ...lida, metadados: semReserva(lida.metadados) } : lida;

        const reservar = async () => {
            const ok = await chatConversationService.reservarMetadados(lida.id, lida.metadados, {
                ...mensagem.metadados,
                reserva: new Date().toISOString(),
            });
            if (!ok) throw new AppError(mensagemOcupada, 409);
            reservada = mensagem;
        };
        const salvar = async (novos) => {
            const limpos = semReserva(novos);
            const atualizada = await chatConversationService
                .atualizarMetadados(lida.id, limpos)
                .catch(() => chatConversationService.atualizarMetadados(lida.id, limpos));
            reservada = null;
            return atualizada;
        };
        const marcarEscrita = () => {
            escritaIniciada = true;
        };
        return await fn(mensagem, { reservar, salvar, marcarEscrita });
    } catch (error) {
        // Depois de uma escrita, a reserva fica até expirar para não repetir a gravação às cegas.
        if (reservada && (!escritaIniciada || (error.statusCode && error.statusCode < 500))) {
            await chatConversationService
                .atualizarMetadados(reservada.id, reservada.metadados)
                .catch((falha) => logger.error(`Chat: falha ao liberar reserva (${falha.message})`));
        }
        throw error;
    } finally {
        emUso.delete(chave);
    }
};

module.exports = { comMensagemTravada };
