const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { ACCESS_COOKIE } = require('../utils/authCookies');
const { ACCESS_TOKEN_TYPE } = require('../utils/tokenUtils');

const readCookie = (header, name) => {
    if (!header) return null;
    for (const part of header.split(';')) {
        const index = part.indexOf('=');
        if (index === -1) continue;
        if (part.slice(0, index).trim() === name) {
            try {
                return decodeURIComponent(part.slice(index + 1).trim());
            } catch {
                return null;
            }
        }
    }
    return null;
};

/** Mesma ordem do HTTP: cookie httpOnly, depois `auth.token` (app mobile) e header Bearer. */
const getHandshakeToken = (handshake = {}) => {
    const headers = handshake.headers ?? {};
    const fromCookie = readCookie(headers.cookie, ACCESS_COOKIE);
    if (fromCookie) return fromCookie;
    if (handshake.auth?.token) return handshake.auth.token;
    if (headers.authorization?.startsWith('Bearer ')) return headers.authorization.split(' ')[1];
    return null;
};

const unauthorized = () => {
    const error = new Error('unauthorized');
    error.data = { code: 'UNAUTHORIZED' };
    return error;
};

const authenticateSocket = (socket, next) => {
    const token = getHandshakeToken(socket.handshake);
    if (!token) return next(unauthorized());

    try {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        // PULSO-TASK-170 (SEC-05): aceitar somente JWT do tipo access e guardar expiração para revalidação
        // if (!decoded.sub) return next(unauthorized());
        if (!decoded.sub || decoded.type !== ACCESS_TOKEN_TYPE) return next(unauthorized());
        socket.data.user = { id: decoded.sub, email: decoded.email, nome: decoded.nome };
        socket.data.tokenExp = typeof decoded.exp === 'number' ? decoded.exp * 1000 : null;
        return next();
    } catch {
        return next(unauthorized());
    }
};

module.exports = { authenticateSocket, getHandshakeToken, readCookie, unauthorized };
