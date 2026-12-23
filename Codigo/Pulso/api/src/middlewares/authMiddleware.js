const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const env = require('../config/env');
const { getAccessTokenFromRequest } = require('../utils/authCookies');
const { ACCESS_TOKEN_TYPE } = require('../utils/tokenUtils');

const authMiddleware = async (req, res, next) => {
    try {
        const token = getAccessTokenFromRequest(req);

        if (!token) {
            throw new AppError('Token não fornecido ou inválido.', 401);
        }

        const decoded = jwt.verify(token, env.JWT_SECRET);

        // PULSO-TASK-170 (SEC-05): aceitar apenas access token (rejeitar oauth_exchange e outros tipos)
        // if (!decoded.sub) {
        if (!decoded.sub || decoded.type !== ACCESS_TOKEN_TYPE) {
            throw new AppError('Token inválido.', 401);
        }

        // Claims já vêm do JWT — evita query ao banco em toda requisição autenticada
        req.user = {
            id: decoded.sub,
            email: decoded.email,
            nome: decoded.nome,
        };

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return next(new AppError('Token expirado.', 401));
        }

        if (error.name === 'JsonWebTokenError') {
            return next(new AppError('Token inválido.', 401));
        }

        next(error);
    }
};

module.exports = authMiddleware;
