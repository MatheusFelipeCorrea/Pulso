jest.mock('../../../src/repositories/notificationRepository');
jest.mock('../../../src/messaging/events', () => ({ emitEventSafely: jest.fn(), EVENT_QUEUES: {} }));

const repository = require('../../../src/repositories/notificationRepository');
const { criarNotificacao } = require('../../../src/services/notificationService');

const aviso = { tipo: 'ORCAMENTO_ESTOURADO', titulo: 't', mensagem: 'm' };

describe('notificações desligadas', () => {
    beforeEach(() => jest.clearAllMocks());

    it('não cria aviso de categoria desligada', async () => {
        repository.categoriasDesativadas.mockResolvedValue(['orcamento']);
        await expect(criarNotificacao('u1', aviso)).resolves.toBeNull();
        expect(repository.criar).not.toHaveBeenCalled();
    });

    it('envia quando não dá para ler a preferência', async () => {
        repository.categoriasDesativadas.mockRejectedValue(new Error('banco'));
        await criarNotificacao('u1', aviso);
        expect(repository.criar).toHaveBeenCalled();
    });
});
