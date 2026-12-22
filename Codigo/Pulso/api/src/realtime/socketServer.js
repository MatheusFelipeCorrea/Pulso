const { Server } = require('socket.io');
const logger = require('../utils/logger');
const { corsOriginOption } = require('../config/corsOrigins');
const { onNotificationCreated } = require('../messaging/consumers/notificationConsumer');
const { authenticateSocket } = require('./socketAuth');
const { registerGroupChatHandlers } = require('./groupChatHandlers');
const { setIO, emitToUser } = require('./emitters');
const { userRoom } = require('./rooms');

/** Sob `/api` para receber o cookie de acesso, que tem `path: '/api'`. */
const SOCKET_PATH = '/api/socket.io';

let io = null;
let unsubscribeNotifications = null;

const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        path: SOCKET_PATH,
        cors: { origin: corsOriginOption(), credentials: true },
        transports: ['websocket', 'polling'],
    });

    io.use(authenticateSocket);

    io.on('connection', (socket) => {
        socket.join(userRoom(socket.data.user.id));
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
