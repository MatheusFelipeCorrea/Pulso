const crypto = require('crypto');
const { oauth2_v2 } = require('@googleapis/oauth2');
const { Prisma } = require('@prisma/client');
const prisma = require('../config/database');
const AppError = require('../utils/appError');
const env = require('../config/env');
const { createOAuthClient } = require('../utils/googleOAuth');
const { encryptTokens, decryptTokens } = require('../utils/googleTokenCrypto');

const googleCalendarSync = require('./googleCalendarSyncService');
const codigoUsoUnicoService = require('./codigoUsoUnicoService');

const SCOPES = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/userinfo.email',
];

const CALLBACK_PATH = '/api/calendario/google/callback';

const buildRedirectUri = (req) => {
    if (env.GOOGLE_CALENDAR_CALLBACK_URL) {
        return env.GOOGLE_CALENDAR_CALLBACK_URL;
    }

    const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
    const host = req.get('host');
    return `${proto}://${host}${CALLBACK_PATH}`;
};

const getOAuthClient = (redirectUri) => createOAuthClient(redirectUri);

// PULSO-TASK-171 (SEC-01): `state` do OAuth assinado, curto e de uso único.
// A chave é derivada do JWT_SECRET com rótulo próprio para que o `state` nunca
// seja aceito como token de acesso (e vice-versa).
const STATE_TTL_MS = 10 * 60 * 1000;
// PULSO-TASK-232: o uso único passou para o banco (`codigoUsoUnicoService`), válido entre instâncias;
// o controle em memória continua lá como fallback quando o banco falha.
// const statesConsumidos = new Map();

const chaveState = () =>
    crypto.createHmac('sha256', env.JWT_SECRET).update('pulso:google-calendar:oauth-state').digest();

const assinarState = (payload) =>
    crypto.createHmac('sha256', chaveState()).update(payload).digest('base64url');

// PULSO-TASK-232: limpeza feita pelo `codigoUsoUnicoService`
// const limparStatesExpirados = (agora) => {
//     for (const [nonce, expiraEm] of statesConsumidos) {
//         if (expiraEm <= agora) statesConsumidos.delete(nonce);
//     }
// };

const gerarStateOAuth = (usuarioId) => {
    const payload = Buffer.from(
        JSON.stringify({
            u: usuarioId,
            n: crypto.randomBytes(16).toString('hex'),
            e: Date.now() + STATE_TTL_MS,
        })
    ).toString('base64url');

    return `${payload}.${assinarState(payload)}`;
};

/**
 * Valida o `state` recebido no callback e o marca como usado.
 * O controle de reuso fica no banco até a expiração do `state` (PULSO-TASK-232).
 * @returns {Promise<string>} usuarioId que iniciou o fluxo
 */
const consumirStateOAuth = async (state) => {
    const invalido = () => new AppError('Autorização do Google inválida ou expirada', 400);

    if (typeof state !== 'string' || state.length > 1024) throw invalido();

    const [payload, assinatura, ...resto] = state.split('.');
    if (!payload || !assinatura || resto.length > 0) throw invalido();

    const esperada = Buffer.from(assinarState(payload));
    const recebida = Buffer.from(assinatura);
    if (esperada.length !== recebida.length || !crypto.timingSafeEqual(esperada, recebida)) {
        throw invalido();
    }

    let dados;
    try {
        dados = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    } catch {
        throw invalido();
    }

    const agora = Date.now();
    // limparStatesExpirados(agora); // PULSO-TASK-232

    if (!dados?.u || !dados?.n || typeof dados.e !== 'number' || dados.e <= agora) {
        throw invalido();
    }

    // if (statesConsumidos.has(dados.n)) throw invalido();
    // statesConsumidos.set(dados.n, dados.e);
    const primeiroUso = await codigoUsoUnicoService.consumir(
        codigoUsoUnicoService.TIPOS.GOOGLE_CALENDAR_STATE,
        dados.n,
        dados.e
    );
    if (!primeiroUso) throw invalido();

    return dados.u;
};

const parseTokens = (tokensGoogle) => decryptTokens(tokensGoogle);

const obterEmailContaGoogle = async (tokensGoogle) => {
    if (!tokensGoogle) return null;

    const client = getOAuthClient(
        env.GOOGLE_CALENDAR_CALLBACK_URL || 'http://localhost:3333/api/calendario/google/callback'
    );
    client.setCredentials(parseTokens(tokensGoogle));

    const oauth2 = new oauth2_v2.Oauth2({ auth: client });
    const { data } = await oauth2.userinfo.get();
    return data.email ?? null;
};

const ensureConfig = async (usuarioId) => {
    const existente = await prisma.configuracaoUsuario.findUnique({ where: { usuarioId } });
    if (existente) return existente;
    return prisma.configuracaoUsuario.create({ data: { usuarioId } });
};

const obterStatus = async (usuarioId) => {
    const config = await prisma.configuracaoUsuario.findUnique({ where: { usuarioId } });

    const conectado = Boolean(config?.googleCalendarAtivo && config?.tokensGoogle);
    if (!conectado) {
        return { conectado: false, email: null };
    }

    let email = config.googleCalendarEmail ?? null;

    if (!email) {
        try {
            email = await obterEmailContaGoogle(config.tokensGoogle);
            if (email) {
                await prisma.configuracaoUsuario.update({
                    where: { usuarioId },
                    data: { googleCalendarEmail: email },
                });
            }
        } catch {
            email = null;
        }
    }

    return { conectado: true, email };
};

const obterUrlConexao = async (usuarioId, req) => {
    await ensureConfig(usuarioId);
    const redirectUri = buildRedirectUri(req);
    const client = getOAuthClient(redirectUri);

    const url = client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: SCOPES,
        // state: usuarioId, // PULSO-TASK-171 (SEC-01): id em claro permitia CSRF
        state: gerarStateOAuth(usuarioId),
    });

    return { url, redirectUri };
};

const processarCallback = async (code, usuarioId, redirectUri) => {
    if (!code || !usuarioId) {
        throw new AppError('Autorização do Google inválida', 400);
    }

    const client = getOAuthClient(redirectUri);
    const { tokens } = await client.getToken(code);
    client.setCredentials(tokens);

    let googleCalendarEmail = null;
    try {
        const oauth2 = new oauth2_v2.Oauth2({ auth: client });
        const { data } = await oauth2.userinfo.get();
        googleCalendarEmail = data.email ?? null;
    } catch {
        googleCalendarEmail = null;
    }

    await prisma.configuracaoUsuario.upsert({
        where: { usuarioId },
        create: {
            usuarioId,
            googleCalendarAtivo: true,
            tokensGoogle: encryptTokens(tokens),
            googleCalendarEmail,
        },
        update: {
            googleCalendarAtivo: true,
            tokensGoogle: encryptTokens(tokens),
            googleCalendarEmail,
        },
    });

    await googleCalendarSync.garantirCalendarioPulso(usuarioId);

    return { sucesso: true };
};

const revogarTokensNoGoogle = async (tokensGoogle) => {
    if (!tokensGoogle) return;

    const tokens = parseTokens(tokensGoogle);
    const token = tokens.refresh_token || tokens.access_token;

    if (!token) return;

    const client = getOAuthClient(
        env.GOOGLE_CALENDAR_CALLBACK_URL || 'http://localhost:3333/api/calendario/google/callback'
    );

    try {
        await client.revokeToken(token);
    } catch {
        // Token pode já estar expirado/revogado — o vínculo local ainda é desativado.
    }
};

/**
 * Corta o vínculo OAuth com o Google Calendar.
 * Remove o calendário "Pulso" do Google (some do app do celular).
 * Lembretes do Pulso permanecem no banco — apenas perdem o vínculo de sync.
 */
const desconectar = async (usuarioId) => {
    const config = await prisma.configuracaoUsuario.findUnique({ where: { usuarioId } });

    // PULSO-TASK-172 (SEC-10): desconexões antigas deixavam os tokens no banco.
    if (!config?.googleCalendarAtivo && config?.tokensGoogle) {
        await prisma.configuracaoUsuario.update({
            where: { usuarioId },
            data: { tokensGoogle: Prisma.DbNull },
        });
        return;
    }

    if (!config?.googleCalendarAtivo) return;

    await googleCalendarSync.removerCalendarioPulso(usuarioId);

    await prisma.lembrete.updateMany({
        where: { usuarioId },
        data: { sincronizado: false, googleEventId: null },
    });

    if (config.tokensGoogle) {
        try {
            await revogarTokensNoGoogle(config.tokensGoogle);
        } catch {
            // Tokens ilegíveis não podem impedir a limpeza local (PULSO-TASK-172).
        }
    }

    await prisma.configuracaoUsuario.update({
        where: { usuarioId },
        data: {
            googleCalendarAtivo: false,
            googleCalendarId: null,
            googleCalendarEmail: null,
            tokensGoogle: Prisma.DbNull, // PULSO-TASK-172 (SEC-10)
        },
    });
};

module.exports = {
    obterStatus,
    obterUrlConexao,
    consumirStateOAuth,
    processarCallback,
    desconectar,
    buildRedirectUri,
};
