const { rateLimit } = require('express-rate-limit');

const rateLimitResponse = {
    status: 'error',
    message: 'Muitas tentativas. Aguarde um minuto e tente novamente.',
};

const baseAuthRateLimitOptions = {
    windowMs: 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: rateLimitResponse,
};

/**
 * Cada rota sensível tem contador próprio por IP (instâncias separadas).
 */
const createAuthRouteRateLimit = () => rateLimit({ ...baseAuthRateLimitOptions });

const LOGIN_CONTA_JANELA_MS = 15 * 60 * 1000;
const LOGIN_CONTA_MAX_FALHAS = 10;

/**
 * Limite por conta, somado ao limite por IP: segura quem testa senhas trocando de rede. Só conta
 * as tentativas que falharam e passa sozinho em 15 minutos; quem já está logado não é afetado.
 */
const authLoginContaRateLimit = rateLimit({
    ...baseAuthRateLimitOptions,
    windowMs: LOGIN_CONTA_JANELA_MS,
    max: LOGIN_CONTA_MAX_FALHAS,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => String(req.body?.email ?? '').trim().toLowerCase(),
    message: {
        status: 'error',
        message: 'Muitas tentativas de entrar nessa conta. Aguarde 15 minutos e tente de novo.',
    },
});

const authRegisterRateLimit = createAuthRouteRateLimit();
const authLoginRateLimit = createAuthRouteRateLimit();
const authOAuthExchangeRateLimit = createAuthRouteRateLimit();
const authRefreshRateLimit = createAuthRouteRateLimit();
const authLogoutRateLimit = createAuthRouteRateLimit();
const authForgotPasswordRateLimit = createAuthRouteRateLimit();
const authResetPasswordRateLimit = createAuthRouteRateLimit();
const authVerifyEmailRateLimit = createAuthRouteRateLimit();
const authResendVerificationRateLimit = createAuthRouteRateLimit();

/** @deprecated Use limitadores por rota — mantido para compatibilidade de imports antigos */
const authSensitiveRateLimit = authLoginRateLimit;

module.exports = {
    authSensitiveRateLimit,
    authRegisterRateLimit,
    authLoginRateLimit,
    authLoginContaRateLimit,
    authOAuthExchangeRateLimit,
    authRefreshRateLimit,
    authLogoutRateLimit,
    authForgotPasswordRateLimit,
    authResetPasswordRateLimit,
    authVerifyEmailRateLimit,
    authResendVerificationRateLimit,
};
