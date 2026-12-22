const googleCalendarSync = require('../../services/googleCalendarSyncService');

const ACTIONS = Object.freeze({
    REMOVE_EVENT: 'remove-event',
});

const handleCalendarSyncEvent = async ({ action, usuarioId, googleEventId }) => {
    if (action === ACTIONS.REMOVE_EVENT) {
        await googleCalendarSync.removerEventoLembrete(usuarioId, googleEventId);
        return;
    }
    throw new Error(`Ação de sincronização desconhecida: ${action}`);
};

module.exports = { handleCalendarSyncEvent, ACTIONS };
