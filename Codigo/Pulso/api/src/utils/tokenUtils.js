const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

const ACCESS_TOKEN_TYPE = 'access';
const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const REFRESH_TOKEN_REMEMBER_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const signAccessToken = (usuario) =>
    jwt.sign(
        {
            type: ACCESS_TOKEN_TYPE,
            sub: usuario.id,
            email: usuario.email,
            nome: usuario.nome,
        },
        env.JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_TTL }
    );

const getUserIdFromAccessToken = (token) => {
    if (!token) return null;
    try {
        const decoded = jwt.verify(token, env.JWT_SECRET, { ignoreExpiration: true });
        if (decoded?.type !== ACCESS_TOKEN_TYPE || !decoded?.sub) {
            return null;
        }
        return decoded.sub;
    } catch {
        return null;
    }
};

/** O banco guarda só o resumo do token: quem ler a tabela não consegue usar a sessão nem o link. */
const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

const createRefreshTokenValue = () => crypto.randomBytes(48).toString('hex');

const getRefreshTokenExpiry = (lembrarMe = false) =>
    new Date(Date.now() + (lembrarMe ? REFRESH_TOKEN_REMEMBER_TTL_MS : REFRESH_TOKEN_TTL_MS));

module.exports = {
    ACCESS_TOKEN_TYPE,
    ACCESS_TOKEN_TTL,
    REFRESH_TOKEN_TTL_MS,
    REFRESH_TOKEN_REMEMBER_TTL_MS,
    signAccessToken,
    getUserIdFromAccessToken,
    hashToken,
    createRefreshTokenValue,
    getRefreshTokenExpiry,
};
