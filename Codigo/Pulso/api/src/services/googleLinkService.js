const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');
const AppError = require('../utils/appError');
const { createOAuthClient } = require('../utils/googleOAuth');
const authRepository = require('../repositories/authRepository');
const codigoUsoUnicoService = require('./codigoUsoUnicoService');
const perfilService = require('./perfilService');
const { isPrismaUniqueViolation } = require('../utils/prismaErrors');

/**
 * Vínculo da conta Google (PULSO-FEAT-123). Reaproveita o redirect do login, para não exigir nada
 * novo no console do Google, e só grava o vínculo depois de uma confirmação autenticada: o retorno
 * do Google sozinho não prova quem está no navegador.
 */
const TIPO_STATE = 'google_link_state';
const TIPO_CONFIRMACAO = 'google_link_confirm';

const assinar = (payload, expiresIn) =>
    jwt.sign({ ...payload, jti: crypto.randomUUID() }, env.JWT_SECRET, { expiresIn });

const ler = (token, tipo) => {
    try {
        const dados = jwt.verify(token, env.JWT_SECRET);
        return dados.type === tipo ? dados : null;
    } catch {
        return null;
    }
};

/** Ignora a validade: um state vencido tem de ser recusado aqui, e não seguir para o login. */
const ehStateDeVinculo = (state) => {
    if (typeof state !== 'string') return false;
    try {
        return jwt.verify(state, env.JWT_SECRET, { ignoreExpiration: true }).type === TIPO_STATE;
    } catch {
        return false;
    }
};

const obterUrl = async (usuarioId, { senhaAtual }) => {
    const usuario = await perfilService.buscarUsuario(usuarioId);
    if (usuario.googleId) throw new AppError('Sua conta Google já está conectada.', 409);
    if (usuario.senhaHash) await perfilService.conferirSenha(usuario, senhaAtual);

    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_CALLBACK_URL) {
        throw new AppError('A conexão com o Google não está configurada neste ambiente.', 503);
    }

    const url = createOAuthClient(env.GOOGLE_CALLBACK_URL).generateAuthUrl({
        scope: ['openid', 'email', 'profile'],
        prompt: 'select_account',
        state: assinar({ type: TIPO_STATE, sub: usuarioId }, '10m'),
    });

    return { url };
};

const redirecionarPara = (params) =>
    `${env.FRONTEND_URL}/profile?${new URLSearchParams(params).toString()}`;

/** Retorno do Google: troca o código e devolve ao app um token de confirmação de curta duração. */
const processarRetorno = async ({ code, state }) => {
    const dados = ler(state, TIPO_STATE);
    if (!dados || !code) return redirecionarPara({ google: 'erro' });

    try {
        const client = createOAuthClient(env.GOOGLE_CALLBACK_URL);
        const { tokens } = await client.getToken(code);
        const ticket = await client.verifyIdToken({
            idToken: tokens.id_token,
            audience: env.GOOGLE_CLIENT_ID,
        });
        const googleId = ticket.getPayload()?.sub;
        if (!googleId) return redirecionarPara({ google: 'erro' });

        return redirecionarPara({
            googleLink: assinar({ type: TIPO_CONFIRMACAO, sub: dados.sub, googleId }, '2m'),
        });
    } catch {
        return redirecionarPara({ google: 'erro' });
    }
};

const confirmar = async (usuarioId, { token }) => {
    const dados = ler(token, TIPO_CONFIRMACAO);
    const invalido = () => new AppError('A autorização do Google expirou. Tente conectar de novo.', 400);

    if (!dados || dados.sub !== usuarioId) throw invalido();

    const primeiroUso = await codigoUsoUnicoService.consumir(
        codigoUsoUnicoService.TIPOS.OAUTH_EXCHANGE,
        dados.jti,
        dados.exp * 1000 + 5000
    );
    if (!primeiroUso) throw invalido();

    const emUso = new AppError('Essa conta Google já está ligada a outro usuário do Pulso.', 409);
    const dono = await authRepository.findByGoogleId(dados.googleId);
    if (dono && dono.id !== usuarioId) throw emUso;

    try {
        await authRepository.updateUser(usuarioId, { googleId: dados.googleId, verificado: true });
    } catch (error) {
        if (isPrismaUniqueViolation(error)) throw emUso;
        throw error;
    }

    return perfilService.obterPerfil(usuarioId);
};

const desconectar = async (usuarioId, { senhaAtual }) => {
    const usuario = await perfilService.buscarUsuario(usuarioId);
    if (!usuario.googleId) throw new AppError('Sua conta não está conectada ao Google.', 409);
    if (!usuario.senhaHash) {
        throw new AppError('Defina uma senha antes de desconectar o Google, para não perder o acesso.', 400);
    }
    await perfilService.conferirSenha(usuario, senhaAtual);

    await authRepository.updateUser(usuarioId, { googleId: null, provedorAuth: 'EMAIL' });
    return perfilService.obterPerfil(usuarioId);
};

module.exports = { ehStateDeVinculo, obterUrl, processarRetorno, confirmar, desconectar };
