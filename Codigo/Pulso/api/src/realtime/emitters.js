const logger = require('../utils/logger');
const { userRoom, groupRoom } = require('./rooms');

let io = null;

const setIO = (server) => {
    io = server;
};

/** Emissões são best-effort: sem servidor de socket (testes, Vercel) ou em erro, nada quebra. */
const emitToRoom = (room, event, payload) => {
    if (!io) return false;
    try {
        io.to(room).emit(event, payload);
        return true;
    } catch (error) {
        logger.warn(`Falha ao emitir "${event}" para ${room}: ${error.message}`);
        return false;
    }
};

const emitToUser = (usuarioId, event, payload) => emitToRoom(userRoom(usuarioId), event, payload);
const emitToGroup = (grupoId, event, payload) => emitToRoom(groupRoom(grupoId), event, payload);

const disconnectUserSockets = (usuarioId) => {
    if (!io || !usuarioId) return false;
    try {
        io.in(userRoom(usuarioId)).disconnectSockets(true);
        return true;
    } catch (error) {
        logger.warn(`Falha ao desconectar sockets de ${usuarioId}: ${error.message}`);
        return false;
    }
};

const removeUserFromGroup = (usuarioId, grupoId) => {
    if (!io || !usuarioId || !grupoId) return false;
    try {
        io.in(userRoom(usuarioId)).socketsLeave(groupRoom(grupoId));
        return true;
    } catch (error) {
        logger.warn(
            `Falha ao remover usuário ${usuarioId} da sala do grupo ${grupoId}: ${error.message}`
        );
        return false;
    }
};

const clearGroupRoom = (grupoId) => {
    if (!io || !grupoId) return false;
    try {
        io.in(groupRoom(grupoId)).socketsLeave(groupRoom(grupoId));
        return true;
    } catch (error) {
        logger.warn(`Falha ao esvaziar sala do grupo ${grupoId}: ${error.message}`);
        return false;
    }
};

module.exports = {
    setIO,
    emitToUser,
    emitToGroup,
    disconnectUserSockets,
    removeUserFromGroup,
    clearGroupRoom,
};
