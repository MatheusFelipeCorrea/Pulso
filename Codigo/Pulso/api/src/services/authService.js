const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const authRepository = require('../repositories/authRepository');
const { emitEvent, emitEventSafely, EVENT_QUEUES } = require('../messaging/events');
const { disconnectUserSockets } = require('../realtime/emitters');
const categoryService = require('./categoryService');
const codigoUsoUnicoService = require('./codigoUsoUnicoService');
const logger = require('../utils/logger');
const env = require('../config/env');
const { TERMOS_VERSAO } = require('../constants/termos');
const { isPrismaUniqueViolation, mapPrismaUniqueViolation } = require('../utils/prismaErrors');
const {
    signAccessToken,
    hashToken,
    createRefreshTokenValue,
    getRefreshTokenExpiry,
} = require('../utils/tokenUtils');

/** Na fila o envio ganha retentativas; sem broker é síncrono e a falha chega ao chamador como antes. */
const enviarEmail = (template, email, token) => emitEvent(EVENT_QUEUES.EMAIL, { template, email, token });

const SENHA_FORTE_REGEX =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

const SALT_ROUNDS = 12;
const TOKEN_VERIFICACAO_TTL_MS = 24 * 60 * 60 * 1000;
const TOKEN_RESET_TTL_MS = 60 * 60 * 1000;
const OAUTH_EXCHANGE_TTL = '60s';
const OAUTH_EXCHANGE_TTL_MS = 60 * 1000;

// PULSO-TASK-169 (SEC-08): registro em memória de códigos OAuth já consumidos com TTL (single-instance Render)
// PULSO-TASK-232: substituído pelo registro no banco (`codigoUsoUnicoService`), válido entre instâncias;
// o controle em memória continua lá como fallback quando o banco falha.
// const consumedOAuthExchanges = new Map();
//
// const purgeExpiredOAuthExchanges = (now = Date.now()) => {
//     for (const [key, expiresAt] of consumedOAuthExchanges.entries()) {
//         if (expiresAt <= now) {
//             consumedOAuthExchanges.delete(key);
//         }
//     }
// };

const aceiteDosTermos = () => ({ termosAceitosEm: new Date(), termosVersao: TERMOS_VERSAO });

const maskEmail = (email) => {
    const [local, domain] = email.split('@');

    if (!local || !domain) {
        return email;
    }

    return `${local.charAt(0)}***@${domain}`;
};

/**
 * Envia sem segurar a resposta: o tempo de espera do email diria quem tem conta.
 */
const enviarEmSegundoPlano = (template, email, token, descricao) => {
    enviarEmail(template, email, token).catch((error) => {
        logger.warn(`Falha ao enviar email de ${descricao} para ${maskEmail(email)}: ${error.message}`);
    });
};

const validateSenhaForte = (senha) => {
    if (!SENHA_FORTE_REGEX.test(senha)) {
        throw new AppError(
            'Senha deve ter no mínimo 8 caracteres, 1 maiúscula, 1 número e 1 caractere especial.',
            400
        );
    }
};

const registerUser = async ({ nome, email, senha, confirmarSenha }) => {
    if (senha !== confirmarSenha) {
        throw new AppError('As senhas não conferem.', 400);
    }

    validateSenhaForte(senha);

    const existing = await authRepository.findByEmail(email);
    if (existing) {
        throw new AppError('Este email já está cadastrado.', 409);
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);
    const tokenVerificacaoEmail = crypto.randomBytes(32).toString('hex');
    const tokenVerificacaoExpira = new Date(Date.now() + TOKEN_VERIFICACAO_TTL_MS);

    let usuario;
    try {
        usuario = await authRepository.createUser({
            nome,
            email: email.trim().toLowerCase(),
            senhaHash,
            provedorAuth: 'EMAIL',
            verificado: false,
            tokenVerificacaoEmail: hashToken(tokenVerificacaoEmail),
            tokenVerificacaoExpira,
            ...aceiteDosTermos(),
            configuracoes: {
                create: {
                    tema: 'CLARO',
                    gamificacaoAtiva: true,
                },
            },
            sequencia: {
                create: {
                    sequenciaAtual: 0,
                    maiorSequencia: 0,
                    xp: 0,
                    nivel: 'INICIANTE',
                },
            },
        });
    } catch (error) {
        if (isPrismaUniqueViolation(error)) {
            throw mapPrismaUniqueViolation(error);
        }
        throw error;
    }

    await categoryService.seedCategoriasPadrao(usuario.id);

    try {
        await enviarEmail('verification', email, tokenVerificacaoEmail);
    } catch (error) {
        logger.warn(`Falha ao enviar email de verificação para ${email}: ${error.message}`);

        return {
            message:
                'Cadastro realizado! Não foi possível enviar o email agora — use "Reenviar verificação" em instantes.',
            email: email.trim().toLowerCase(),
            emailPendente: true,
        };
    }

    return {
        message: 'Cadastro realizado! Verifique seu email.',
        email: email.trim().toLowerCase(),
    };
};

const verifyEmail = async (token) => {
    const usuario = await authRepository.findByVerificationToken(token);

    if (!usuario) {
        throw new AppError('Token de verificação inválido.', 400);
    }

    if (usuario.verificado) {
        return {
            message: 'Email já foi verificado anteriormente.',
            alreadyVerified: true,
        };
    }

    if (!usuario.tokenVerificacaoExpira || usuario.tokenVerificacaoExpira < new Date()) {
        throw new AppError('Token expirado. Solicite um novo email de verificação.', 400);
    }

    await authRepository.updateUser(usuario.id, {
        verificado: true,
        tokenVerificacaoEmail: null,
        tokenVerificacaoExpira: null,
    });

    return {
        message: 'Email verificado com sucesso!',
        verified: true,
    };
};

const resendVerificationEmail = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    const usuario = await authRepository.findByEmail(normalizedEmail);

    if (usuario && !usuario.verificado && usuario.provedorAuth === 'EMAIL') {
        const tokenVerificacaoEmail = crypto.randomBytes(32).toString('hex');

        await authRepository.updateUser(usuario.id, {
            tokenVerificacaoEmail: hashToken(tokenVerificacaoEmail),
            tokenVerificacaoExpira: new Date(Date.now() + TOKEN_VERIFICACAO_TTL_MS),
        });
        enviarEmSegundoPlano('verification', normalizedEmail, tokenVerificacaoEmail, 'verificação');
    }

    // Resposta única: não diz se o email tem conta, nem se ela já foi confirmada
    return {
        message: 'Se houver uma conta esperando confirmação, o email chega em instantes.',
        email: normalizedEmail,
    };
};

const defaultUserRelations = {
    configuracoes: {
        create: {
            tema: 'CLARO',
            gamificacaoAtiva: true,
        },
    },
    sequencia: {
        create: {
            sequenciaAtual: 0,
            maiorSequencia: 0,
            xp: 0,
            nivel: 'INICIANTE',
        },
    },
};

const issueAuthTokens = async (usuario, lembrarMe = false, meta = {}) => {
    const accessToken = signAccessToken(usuario);
    const refreshToken = createRefreshTokenValue();
    const refreshExpiresAt = getRefreshTokenExpiry(lembrarMe);

    await authRepository.createRefreshToken({
        usuarioId: usuario.id,
        token: refreshToken,
        expiraEm: refreshExpiresAt,
        sessaoId: crypto.randomUUID(),
        ...meta,
    });

    return { accessToken, refreshToken, refreshExpiresAt };
};

const formatUserResponse = (usuario) => {
    const modoUso = usuario.configuracoes?.modoUso ?? 'CLT';
    const vtRaw = usuario.configuracoes?.vtHabilitado;

    let vtHabilitado = false;
    if (modoUso === 'ESTAGIARIO' || modoUso === 'CLT') {
        vtHabilitado = true;
    } else if (modoUso === 'PJ') {
        vtHabilitado = vtRaw ?? null;
    }

    return {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        urlAvatar: usuario.urlAvatar,
        modoUso,
        vtHabilitado,
        termosPendentes: usuario.termosVersao !== TERMOS_VERSAO,
        valorPadraoPassagem: usuario.configuracoes?.valorPadraoPassagem
            ? Number(usuario.configuracoes.valorPadraoPassagem).toFixed(2)
            : null,
    };
};

const loginUser = async ({ email, senha, lembrarMe = false }, meta) => {
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !senha) {
        throw new AppError('Email ou senha incorretos.', 401);
    }

    const usuario = await authRepository.findByEmail(normalizedEmail);

    if (!usuario || !usuario.senhaHash) {
        throw new AppError('Email ou senha incorretos.', 401);
    }

    // PULSO-TASK-167 (SEC-06): checar senha antes de revelar status de verificação (evita enumeração)
    // if (!usuario.verificado) {
    //     throw new AppError(
    //         'Você precisa verificar seu email antes de fazer login. Verifique sua caixa de entrada.',
    //         403
    //     );
    // }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);

    if (!senhaValida) {
        throw new AppError('Email ou senha incorretos.', 401);
    }

    if (!usuario.verificado) {
        throw new AppError(
            'Você precisa verificar seu email antes de fazer login. Verifique sua caixa de entrada.',
            403
        );
    }

    const { accessToken, refreshToken, refreshExpiresAt } = await issueAuthTokens(usuario, lembrarMe, meta);

    return {
        accessToken,
        refreshToken,
        refreshExpiresAt,
        user: formatUserResponse(usuario),
    };
};

const refreshAccessToken = async (refreshToken, meta = {}) => {
    const stored = await authRepository.findRefreshToken(refreshToken);

    if (!stored) {
        throw new AppError('Sessão expirada. Faça login novamente.', 401);
    }

    if (stored.revogado) {
        // Reapresentação de um refresh token já revogado (rotação single-use) sinaliza
        // possível token roubado — revoga toda a sessão do usuário por segurança.
        await authRepository.revokeAllRefreshTokensForUser(stored.usuarioId);
        throw new AppError('Sessão expirada. Faça login novamente.', 401);
    }

    if (stored.expiraEm < new Date()) {
        throw new AppError('Sessão expirada. Faça login novamente.', 401);
    }

    const usuario = await authRepository.findById(stored.usuarioId);

    if (!usuario) {
        throw new AppError('Sessão expirada. Faça login novamente.', 401);
    }

    // Rotação: o refresh token apresentado é revogado e substituído por um novo,
    // de uso único, mantendo a mesma janela de expiração original da sessão.
    if (!(await authRepository.revokeRefreshToken(refreshToken))) {
        throw new AppError('Sessão expirada. Faça login novamente.', 401);
    }
    const novoRefreshToken = createRefreshTokenValue();
    await authRepository.createRefreshToken({
        usuarioId: usuario.id,
        token: novoRefreshToken,
        expiraEm: stored.expiraEm,
        sessaoId: stored.sessaoId || crypto.randomUUID(),
        userAgent: meta.userAgent ?? stored.userAgent,
        ipMascarado: meta.ipMascarado ?? stored.ipMascarado,
    });

    return {
        accessToken: signAccessToken(usuario),
        refreshToken: novoRefreshToken,
        refreshExpiresAt: stored.expiraEm,
    };
};

const logoutUser = async (refreshToken, usuarioId = null) => {
    // PULSO-TASK-170 (SEC-05): revogar refresh token e encerrar conexões ativas no Socket.IO
    let resolvedUserId = usuarioId;
    if (refreshToken) {
        const revoked = await authRepository.revokeRefreshToken(refreshToken);
        if (!resolvedUserId && revoked?.usuarioId) {
            resolvedUserId = revoked.usuarioId;
        }
    }

    if (resolvedUserId) {
        disconnectUserSockets(resolvedUserId);
    }

    return {
        message: 'Logout realizado com sucesso.',
    };
};

const getAuthenticatedUser = async (userId) => {
    const usuario = await authRepository.findById(userId);

    if (!usuario) {
        throw new AppError('Usuário não encontrado.', 404);
    }

    return formatUserResponse(usuario);
};

const aceitarTermos = async (userId) => {
    await authRepository.updateUser(userId, aceiteDosTermos());
    return getAuthenticatedUser(userId);
};

const requestPasswordReset = async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    const usuario = await authRepository.findByEmail(normalizedEmail);

    const response = {
        message: 'Email de recuperação enviado.',
        email: maskEmail(normalizedEmail),
    };

    if (usuario && !usuario.senhaHash && usuario.googleId) {
        enviarEmSegundoPlano('google-login', normalizedEmail, undefined, 'recuperação');
        return response;
    }

    if (!usuario || !usuario.senhaHash) {
        return response;
    }

    const tokenResetSenha = crypto.randomBytes(32).toString('hex');

    await authRepository.updateUser(usuario.id, {
        tokenResetSenha: hashToken(tokenResetSenha),
        tokenResetExpira: new Date(Date.now() + TOKEN_RESET_TTL_MS),
    });
    enviarEmSegundoPlano('password-reset', normalizedEmail, tokenResetSenha, 'recuperação');

    return response;
};

const validateResetToken = async (token) => {
    const usuario = await authRepository.findByResetToken(token);

    if (!usuario || !usuario.tokenResetExpira || usuario.tokenResetExpira < new Date()) {
        throw new AppError('Token inválido ou expirado.', 400);
    }

    return {
        valid: true,
        // PULSO-TASK-168 (SEC-07): mascarar email ao validar token de reset
        // email: usuario.email,
        email: maskEmail(usuario.email),
    };
};

const resetPassword = async (token, { senha, confirmarSenha }) => {
    if (senha !== confirmarSenha) {
        throw new AppError('As senhas não conferem.', 400);
    }

    validateSenhaForte(senha);

    const usuario = await authRepository.findByResetToken(token);

    if (!usuario || !usuario.tokenResetExpira || usuario.tokenResetExpira < new Date()) {
        throw new AppError('Token inválido ou expirado.', 400);
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

    await authRepository.updateUser(usuario.id, {
        senhaHash,
        senhaAlteradaEm: new Date(),
        tokenResetSenha: null,
        tokenResetExpira: null,
    });

    await authRepository.revokeAllRefreshTokensForUser(usuario.id);
    disconnectUserSockets(usuario.id);
    await emitEventSafely(EVENT_QUEUES.EMAIL, { template: 'password-changed', email: usuario.email });

    return {
        message: 'Senha alterada com sucesso.',
    };
};

const authenticateGoogle = async (profile) => {
    const googleId = profile.id;
    const email = profile.emails?.[0]?.value?.toLowerCase().trim();
    const nome = profile.displayName || profile.name?.givenName || 'Usuário Pulso';
    const urlAvatar = profile.photos?.[0]?.value || null;

    if (!email || profile.emails[0].verified === false) {
        throw new AppError('Não foi possível obter o email da conta Google.', 400);
    }

    const byGoogleId = await authRepository.findByGoogleId(googleId);
    if (byGoogleId) {
        if (!byGoogleId.verificado) {
            return authRepository.updateUser(byGoogleId.id, { verificado: true });
        }
        return byGoogleId;
    }

    const byEmail = await authRepository.findByEmail(email);

    if (byEmail) {
        // Cadastro nunca confirmado: quem prova ser dono do email é o Google. A senha, o nome e os
        // links criados antes são de quem se cadastrou sem provar, e deixam de valer.
        if (!byEmail.verificado) {
            await authRepository.revokeAllRefreshTokensForUser(byEmail.id);
            return authRepository.updateUser(byEmail.id, {
                googleId,
                provedorAuth: 'GOOGLE',
                verificado: true,
                nome,
                urlAvatar,
                senhaHash: null,
                tokenVerificacaoEmail: null,
                tokenVerificacaoExpira: null,
                tokenResetSenha: null,
                tokenResetExpira: null,
                termosAceitosEm: null,
                termosVersao: null,
            });
        }

        // Quem tem senha só ganha o Google pelo perfil, confirmando a senha
        if (byEmail.provedorAuth === 'EMAIL' || byEmail.senhaHash) {
            throw new AppError(
                'Este email já está cadastrado com senha. Entre com email e senha e conecte o Google em Meu Perfil.',
                409
            );
        }

        if (byEmail.googleId && byEmail.googleId !== googleId) {
            throw new AppError('Conta Google não corresponde a este email.', 409);
        }

        return authRepository.updateUser(byEmail.id, {
            googleId,
            provedorAuth: 'GOOGLE',
            verificado: true,
            urlAvatar: byEmail.urlAvatar || urlAvatar,
            nome: byEmail.nome || nome,
        });
    }

    return authRepository.createUser({
        nome,
        email,
        googleId,
        urlAvatar,
        provedorAuth: 'GOOGLE',
        verificado: true,
        senhaHash: null,
        ...defaultUserRelations,
    }).then(async (usuario) => {
        await categoryService.seedCategoriasPadrao(usuario.id);
        return usuario;
    });
};

const buildGoogleCallbackRedirect = async (usuario) => {
    const exchangeToken = jwt.sign(
        // PULSO-TASK-169 (SEC-08): incluir jti para garantir uso único no exchange
        // { type: 'oauth_exchange', sub: usuario.id },
        { type: 'oauth_exchange', sub: usuario.id, jti: crypto.randomUUID() },
        env.JWT_SECRET,
        { expiresIn: OAUTH_EXCHANGE_TTL }
    );

    const params = new URLSearchParams({ exchange: exchangeToken });
    return `${env.FRONTEND_URL}/auth/callback?${params.toString()}`;
};

const exchangeOAuthSession = async (exchangeToken, meta) => {
    if (!exchangeToken) {
        throw new AppError('Sessão OAuth inválida.', 400);
    }

    let decoded;
    try {
        decoded = jwt.verify(exchangeToken, env.JWT_SECRET);
    } catch {
        throw new AppError('Sessão OAuth expirada. Tente entrar com Google novamente.', 401);
    }

    if (decoded.type !== 'oauth_exchange' || !decoded.sub) {
        throw new AppError('Sessão OAuth inválida.', 400);
    }

    const now = Date.now();
    // purgeExpiredOAuthExchanges(now); // PULSO-TASK-232
    const exchangeKey =
        decoded.jti || crypto.createHash('sha256').update(String(exchangeToken)).digest('hex');

    // PULSO-TASK-232: uso único persistido no banco (vale entre instâncias e após restart)
    // if (consumedOAuthExchanges.has(exchangeKey)) {
    //     throw new AppError('Sessão OAuth expirada. Tente entrar com Google novamente.', 401);
    // }

    const expiresAt = decoded.exp ? decoded.exp * 1000 + 5000 : now + OAUTH_EXCHANGE_TTL_MS + 5000;
    // consumedOAuthExchanges.set(exchangeKey, expiresAt);
    const primeiroUso = await codigoUsoUnicoService.consumir(
        codigoUsoUnicoService.TIPOS.OAUTH_EXCHANGE,
        exchangeKey,
        expiresAt
    );
    if (!primeiroUso) {
        throw new AppError('Sessão OAuth expirada. Tente entrar com Google novamente.', 401);
    }

    const usuario = await authRepository.findById(decoded.sub);
    if (!usuario) {
        throw new AppError('Usuário não encontrado.', 404);
    }

    const tokens = await issueAuthTokens(usuario, false, meta);

    return {
        ...tokens,
        user: formatUserResponse(usuario),
    };
};

const buildGoogleErrorRedirect = (error) => {
    const message =
        error instanceof AppError
            ? error.message
            : 'Não foi possível entrar com Google. Tente novamente.';

    const params = new URLSearchParams({
        error: 'google_auth_failed',
        message,
    });

    return `${env.FRONTEND_URL}/auth/callback?${params.toString()}`;
};

module.exports = {
    registerUser,
    verifyEmail,
    resendVerificationEmail,
    authenticateGoogle,
    issueAuthTokens,
    loginUser,
    refreshAccessToken,
    logoutUser,
    getAuthenticatedUser,
    aceitarTermos,
    formatUserResponse,
    requestPasswordReset,
    validateResetToken,
    resetPassword,
    buildGoogleCallbackRedirect,
    buildGoogleErrorRedirect,
    exchangeOAuthSession,
};
