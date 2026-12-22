const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { ACCESS_COOKIE } = require('../utils/authCookies');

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
        if (!decoded.sub) return next(unauthorized());
        socket.data.user = { id: decoded.sub, email: decoded.email, nome: decoded.nome };
        return next();
    } catch {
        return next(unauthorized());
    }
};

module.exports = { authenticateSocket, getHandshakeToken, readCookie };
