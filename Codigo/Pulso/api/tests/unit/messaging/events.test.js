jest.mock('../../../src/messaging/publisher', () => ({ publishOrRun: jest.fn() }));
jest.mock('../../../src/messaging/consumer', () => ({ registerConsumer: jest.fn() }));
jest.mock('../../../src/services/googleCalendarSyncService', () => ({ removerEventoLembrete: jest.fn() }));

const { publishOrRun } = require('../../../src/messaging/publisher');
const { registerConsumer } = require('../../../src/messaging/consumer');
const emailProvider = require('../../../src/providers/emailProvider');
const googleCalendarSync = require('../../../src/services/googleCalendarSyncService');
const logger = require('../../../src/utils/logger');
const { emitEvent, emitEventSafely, registerEventConsumers, EVENT_QUEUES } = require('../../../src/messaging/events');
const { onNotificationCreated } = require('../../../src/messaging/consumers/notificationConsumer');
const { handleAiInsightsEvent } = require('../../../src/messaging/consumers/aiInsightsConsumer');

const runLocally = () =>
    publishOrRun.mockImplementation(async (queue, payload, handler) => ({ mode: 'local', result: await handler(payload) }));

describe('messaging/events', () => {
    beforeEach(() => jest.clearAllMocks());

    it('sem broker envia o e-mail de verificação na hora', async () => {
        runLocally();

        await emitEvent(EVENT_QUEUES.EMAIL, { template: 'verification', email: 'a@b.com', token: 't1' });

        expect(publishOrRun.mock.calls[0][0]).toBe(EVENT_QUEUES.EMAIL);
        expect(emailProvider.sendVerificationEmail).toHaveBeenCalledWith('a@b.com', 't1');
    });

    it('mapeia o template de recuperação de senha', async () => {
        runLocally();

        await emitEvent(EVENT_QUEUES.EMAIL, { template: 'password-reset', email: 'a@b.com', token: 't2' });

        expect(emailProvider.sendPasswordResetEmail).toHaveBeenCalledWith('a@b.com', 't2');
    });

    it('sem broker a falha do e-mail propaga para o chamador (comportamento atual)', async () => {
        runLocally();
        emailProvider.sendVerificationEmail.mockRejectedValueOnce(new Error('SMTP fora'));

        await expect(
            emitEvent(EVENT_QUEUES.EMAIL, { template: 'verification', email: 'a@b.com', token: 't' })
        ).rejects.toThrow('SMTP fora');
    });

    it('rejeita template desconhecido', async () => {
        runLocally();

        await expect(emitEvent(EVENT_QUEUES.EMAIL, { template: 'xpto' })).rejects.toThrow('Template');
    });

    it('com broker apenas publica, sem executar o handler', async () => {
        publishOrRun.mockResolvedValue({ mode: 'queued', messageId: 'm-1' });

        await emitEvent(EVENT_QUEUES.EMAIL, { template: 'verification', email: 'a@b.com', token: 't' });

        expect(emailProvider.sendVerificationEmail).not.toHaveBeenCalled();
    });

    it('remove evento do Google Agenda pela fila de sincronização', async () => {
        runLocally();

        await emitEvent(EVENT_QUEUES.CALENDAR_SYNC, { action: 'remove-event', usuarioId: 'u1', googleEventId: 'g1' });

        expect(googleCalendarSync.removerEventoLembrete).toHaveBeenCalledWith('u1', 'g1');
    });

    it('entrega notificações criadas aos listeners de tempo real', async () => {
        runLocally();
        const listener = jest.fn();
        const unsubscribe = onNotificationCreated(listener);

        await emitEvent(EVENT_QUEUES.NOTIFICATION, { usuarioId: 'u1', notificacao: { id: 'n1' } });
        unsubscribe();
        await emitEvent(EVENT_QUEUES.NOTIFICATION, { usuarioId: 'u1', notificacao: { id: 'n2' } });

        expect(listener).toHaveBeenCalledTimes(1);
        expect(listener).toHaveBeenCalledWith({ usuarioId: 'u1', notificacao: { id: 'n1' } });
    });

    it('emitEventSafely nunca rejeita', async () => {
        publishOrRun.mockRejectedValue(new Error('boom'));

        await expect(emitEventSafely(EVENT_QUEUES.NOTIFICATION, {})).resolves.toBeNull();
        expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('boom'));
    });

    it('stub de insights apenas registra o recebimento', async () => {
        await expect(handleAiInsightsEvent({ usuarioId: 'u1' })).resolves.toBeUndefined();
    });

    it('registra um consumidor para cada fila de evento', () => {
        registerEventConsumers();

        expect(registerConsumer).toHaveBeenCalledTimes(Object.values(EVENT_QUEUES).length);
    });
});
