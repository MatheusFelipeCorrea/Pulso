const grupoRepository = require('../repositories/grupoRepository');
const { groupRoom } = require('./rooms');

const TYPING_THROTTLE_MS = 1500;

const reply = (ack, body) => {
    if (typeof ack === 'function') ack(body);
};

const isMember = async (grupoId, usuarioId) => {
    if (typeof grupoId !== 'string' || !grupoId) return false;
    return Boolean(await grupoRepository.buscarMembro(grupoId, usuarioId));
};

/**
 * `chat:join`/`chat:leave` controlam a sala do grupo (somente membros).
 * `chat:typing` é repassado aos demais membros da sala. O envio de mensagens segue pela API REST.
 */
const registerGroupChatHandlers = (socket) => {
    const usuario = socket.data.user;
    let lastTypingAt = 0;

    // `payload ?? {}`: um cliente pode emitir `null`, que o valor padrão do parâmetro não cobre
    // e derrubava o processo com TypeError.
    socket.on('chat:join', async (payload, ack) => {
        try {
            const { grupoId } = payload ?? {};
            if (!(await isMember(grupoId, usuario.id))) {
                return reply(ack, { ok: false, error: 'FORBIDDEN' });
            }
            await socket.join(groupRoom(grupoId));
            return reply(ack, { ok: true });
        } catch {
            return reply(ack, { ok: false, error: 'INTERNAL' });
        }
    });

    socket.on('chat:leave', async (payload, ack) => {
        try {
            const { grupoId } = payload ?? {};
            if (typeof grupoId === 'string') await socket.leave(groupRoom(grupoId));
            reply(ack, { ok: true });
        } catch {
            reply(ack, { ok: false, error: 'INTERNAL' });
        }
    });

    socket.on('chat:typing', (payload) => {
        const { grupoId, digitando = true } = payload ?? {};
        if (typeof grupoId !== 'string' || !socket.rooms.has(groupRoom(grupoId))) return;
        const now = Date.now();
        if (digitando && now - lastTypingAt < TYPING_THROTTLE_MS) return;
        lastTypingAt = digitando ? now : 0;
        socket.to(groupRoom(grupoId)).emit('chat:typing', {
            grupoId,
            usuarioId: usuario.id,
            nome: usuario.nome,
            digitando: Boolean(digitando),
        });
    });
};

module.exports = { registerGroupChatHandlers, TYPING_THROTTLE_MS };
