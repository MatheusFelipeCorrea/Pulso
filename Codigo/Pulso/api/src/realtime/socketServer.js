const { Server } = require('socket.io');
const logger = require('../utils/logger');
const { corsOriginOption } = require('../config/corsOrigins');
const { onNotificationCreated } = require('../messaging/consumers/notificationConsumer');
const { authenticateSocket, unauthorized } = require('./socketAuth');
const { registerGroupChatHandlers } = require('./groupChatHandlers');
const { setIO, emitToUser } = require('./emitters');
const { userRoom } = require('./rooms');

/** Sob `/api` para receber o cookie de acesso, que tem `path: '/api'`. */
const SOCKET_PATH = '/api/socket.io';
const MAX_TIMEOUT_MS = 2_147_483_647;

let io = null;
let unsubscribeNotifications = null;

const bindSessionExpiration = (socket) => {
    socket.use((_packet, next) => {
        if (typeof socket.data?.tokenExp === 'number' && Date.now() >= socket.data.tokenExp) {
            socket.disconnect(true);
            return next(unauthorized());
        }
        return next();
    });

    const expMs = socket.data?.tokenExp;
    if (typeof expMs !== 'number') return;

    const remainingMs = expMs - Date.now();
    if (remainingMs <= 0) {
        socket.disconnect(true);
        return;
    }

    const expiryTimer = setTimeout(() => {
        socket.disconnect(true);
    }, Math.min(remainingMs, MAX_TIMEOUT_MS));
    expiryTimer.unref?.();

    socket.on('disconnect', () => {
        clearTimeout(expiryTimer);
    });
};

const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        path: SOCKET_PATH,
        cors: { origin: corsOriginOption(), credentials: true },
        transports: ['websocket', 'polling'],
    });

    io.use(authenticateSocket);

    io.on('connection', (socket) => {
        socket.join(userRoom(socket.data.user.id));
        bindSessionExpiration(socket);
        if (!socket.connected) return;
        registerGroupChatHandlers(socket);
    });

    setIO(io);
    unsubscribeNotifications = onNotificationCreated(({ usuarioId, notificacao }) => {
        emitToUser(usuarioId, 'notification:new', notificacao);
    });

    logger.info(`⚡ WebSocket ativo em ${SOCKET_PATH}`);
    return io;
};

const getSocketStatus = () => ({
    status: io ? 'up' : 'disabled',
    clients: io ? io.engine.clientsCount : 0,
});

const closeSocket = () =>
    new Promise((resolve) => {
        unsubscribeNotifications?.();
        unsubscribeNotifications = null;
        setIO(null);
        if (!io) return resolve();
        const server = io;
        io = null;
        server.close(() => resolve());
    });

module.exports = { initSocket, closeSocket, getSocketStatus, SOCKET_PATH };
