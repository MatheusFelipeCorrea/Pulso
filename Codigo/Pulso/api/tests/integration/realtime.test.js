jest.mock('../../src/repositories/grupoRepository', () => ({ buscarMembro: jest.fn() }));

const http = require('http');
const jwt = require('jsonwebtoken');
const { io: connectClient } = require('socket.io-client');
const env = require('../../src/config/env');
const authRepository = require('../../src/repositories/authRepository');
const authService = require('../../src/services/authService');
const grupoRepository = require('../../src/repositories/grupoRepository');
const { initSocket, closeSocket, getSocketStatus, SOCKET_PATH } = require('../../src/realtime/socketServer');
const { emitToGroup } = require('../../src/realtime/emitters');
const { handleNotificationEvent } = require('../../src/messaging/consumers/notificationConsumer');

const tokenFor = (sub, nome = 'Teste', options = {}) =>
    jwt.sign({ type: 'access', sub, nome, email: `${sub}@pulso.dev` }, env.JWT_SECRET, {
        expiresIn: '15m',
        ...options,
    });

const waitFor = (socket, event, timeout = 2000) =>
    new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`timeout aguardando ${event}`)), timeout);
        socket.once(event, (payload) => {
            clearTimeout(timer);
            resolve(payload);
        });
    });

const emitWithAck = (socket, event, payload) => new Promise((resolve) => socket.emit(event, payload, resolve));

describe('realtime (Socket.IO)', () => {
    let httpServer;
    let url;
    const clients = [];

    const connect = (options) => {
        const socket = connectClient(url, {
            path: SOCKET_PATH,
            transports: ['websocket'],
            reconnection: false,
            forceNew: true,
            ...options,
        });
        clients.push(socket);
        return socket;
    };

    const connectAs = async (usuarioId, via = 'cookie') => {
        const token = tokenFor(usuarioId);
        const socket =
            via === 'cookie'
                ? connect({ extraHeaders: { cookie: `outro=1; pulso_access=${token}` } })
                : connect({ auth: { token } });
        await waitFor(socket, 'connect');
        return socket;
    };

    beforeAll(async () => {
        httpServer = http.createServer();
        initSocket(httpServer);
        await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${httpServer.address().port}`;
    });

    afterEach(() => {
        clients.splice(0).forEach((socket) => socket.disconnect());
        jest.clearAllMocks();
    });

    afterAll(async () => {
        await closeSocket();
    });

    it('rejeita handshake sem JWT', async () => {
        const socket = connect();
        const error = await waitFor(socket, 'connect_error');
        expect(error.message).toBe('unauthorized');
    });

    it('rejeita JWT assinado com outro segredo', async () => {
        const token = jwt.sign({ type: 'access', sub: 'u1' }, 'outro-segredo');
        const socket = connect({ auth: { token } });
        const error = await waitFor(socket, 'connect_error');
        expect(error.message).toBe('unauthorized');
    });

    it('rejeita token de outro tipo (ex.: oauth_exchange ou sem type) e token já expirado no handshake', async () => {
        const oauthExchange = jwt.sign(
            { type: 'oauth_exchange', sub: 'u1' },
            env.JWT_SECRET,
            { expiresIn: '60s' }
        );
        const semTipo = jwt.sign({ sub: 'u1' }, env.JWT_SECRET, { expiresIn: '15m' });
        const expirado = jwt.sign({ type: 'access', sub: 'u1' }, env.JWT_SECRET, {
            expiresIn: -10,
        });

        for (const token of [oauthExchange, semTipo, expirado]) {
            const socket = connect({ auth: { token } });
            const error = await waitFor(socket, 'connect_error');
            expect(error.message).toBe('unauthorized');
        }
    });

    it('desconecta o socket automaticamente quando o access token expira', async () => {
        const shortToken = tokenFor('u-expira', 'Expira', { expiresIn: 2 });
        const socket = connect({ auth: { token: shortToken } });
        await waitFor(socket, 'connect');
        expect(socket.connected).toBe(true);

        const reason = await waitFor(socket, 'disconnect', 3500);
        expect(reason).toBe('io server disconnect');
        expect(socket.connected).toBe(false);
    });

    it('desconecta os sockets do usuário ao fazer logout', async () => {
        authRepository.revokeRefreshToken.mockResolvedValue({
            id: 'rt-logout',
            usuarioId: 'u-logout',
            revogado: true,
        });

        const alvo = await connectAs('u-logout');
        const outro = await connectAs('u-outro');

        const desconectado = waitFor(alvo, 'disconnect');
        await authService.logoutUser('rt-logout');

        await expect(desconectado).resolves.toBe('io server disconnect');
        expect(alvo.connected).toBe(false);
        expect(outro.connected).toBe(true);
    });

    it('aceita o cookie de acesso e o token do handshake', async () => {
        const viaCookie = await connectAs('u1', 'cookie');
        const viaAuth = await connectAs('u2', 'auth');

        expect(viaCookie.connected).toBe(true);
        expect(viaAuth.connected).toBe(true);
        expect(getSocketStatus()).toMatchObject({ status: 'up' });
    });

    it('entrega notification:new apenas na sala do usuário', async () => {
        const dono = await connectAs('u1');
        const outro = await connectAs('u2');
        const outroRecebeu = jest.fn();
        outro.on('notification:new', outroRecebeu);

        const recebida = waitFor(dono, 'notification:new');
        await handleNotificationEvent({ usuarioId: 'u1', notificacao: { id: 'n1', title: 'Oi' } });

        await expect(recebida).resolves.toEqual({ id: 'n1', title: 'Oi' });
        await new Promise((r) => setTimeout(r, 100));
        expect(outroRecebeu).not.toHaveBeenCalled();
    });

    it('não deixa quem não é membro entrar na sala do grupo', async () => {
        grupoRepository.buscarMembro.mockResolvedValue(null);
        const socket = await connectAs('u3');

        await expect(emitWithAck(socket, 'chat:join', { grupoId: 'g1' })).resolves.toEqual({
            ok: false,
            error: 'FORBIDDEN',
        });
        expect(grupoRepository.buscarMembro).toHaveBeenCalledWith('g1', 'u3');
    });

    it('membros recebem mensagens e o aviso de digitação do grupo', async () => {
        grupoRepository.buscarMembro.mockResolvedValue({ grupoId: 'g1' });
        const ana = await connectAs('ana');
        const bia = await connectAs('bia');
        await emitWithAck(ana, 'chat:join', { grupoId: 'g1' });
        await emitWithAck(bia, 'chat:join', { grupoId: 'g1' });

        const mensagem = waitFor(bia, 'chat:message');
        emitToGroup('g1', 'chat:message', { grupoId: 'g1', mensagem: { id: 'm1', conteudo: 'Olá' } });
        await expect(mensagem).resolves.toMatchObject({ mensagem: { id: 'm1' } });

        const anaRecebeuDigitando = jest.fn();
        ana.on('chat:typing', anaRecebeuDigitando);
        const digitando = waitFor(bia, 'chat:typing');
        ana.emit('chat:typing', { grupoId: 'g1' });
        await expect(digitando).resolves.toMatchObject({ grupoId: 'g1', usuarioId: 'ana', digitando: true });
        expect(anaRecebeuDigitando).not.toHaveBeenCalled();
    });

    it('ignora digitação de quem não entrou na sala', async () => {
        const intruso = await connectAs('intruso');
        grupoRepository.buscarMembro.mockResolvedValue({ grupoId: 'g2' });
        const membro = await connectAs('membro');
        await emitWithAck(membro, 'chat:join', { grupoId: 'g2' });
        const recebeu = jest.fn();
        membro.on('chat:typing', recebeu);

        intruso.emit('chat:typing', { grupoId: 'g2' });
        await new Promise((r) => setTimeout(r, 150));

        expect(recebeu).not.toHaveBeenCalled();
    });
});
