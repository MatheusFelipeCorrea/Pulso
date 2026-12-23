jest.mock('../../../src/config/database', () => ({
    lembrete: { findMany: jest.fn() },
}));
jest.mock('../../../src/services/notificationService', () => ({
    verificarNotificacaoDuplicadaLembrete: jest.fn(),
    criarNotificacao: jest.fn(),
}));
jest.mock('../../../src/utils/dateTimezone', () => ({
    formatDateOnly: jest.fn((d) => new Date(d).toISOString().slice(0, 10)),
    addDays: jest.fn((date, days) => {
        const d = new Date(date);
        d.setDate(d.getDate() + days);
        return d;
    }),
    todayInTimezone: jest.fn(() => '2026-01-10'),
}));

const prisma = require('../../../src/config/database');
const notificationService = require('../../../src/services/notificationService');
const dateTimezone = require('../../../src/utils/dateTimezone');
const reminderAlertService = require('../../../src/services/reminderAlertService');

describe('reminderAlertService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        dateTimezone.todayInTimezone.mockReturnValue('2026-01-10');
        dateTimezone.formatDateOnly.mockImplementation((d) => new Date(d).toISOString().slice(0, 10));
        dateTimezone.addDays.mockImplementation((date, days) => {
            const base = new Date(date);
            base.setDate(base.getDate() + days);
            return base;
        });
    });

    // PULSO-TASK-228 (TST-03): 'DOIS_DIAS' não existe no enum AntecedenciaLembrete; o teste antigo só passava pelo fallback.
    it.each([
        ['NO_DIA', '2026-01-10'],
        ['UM_DIA', '2026-01-09'],
        ['TRES_DIAS', '2026-01-07'],
        ['CINCO_DIAS', '2026-01-05'],
        ['UMA_SEMANA', '2026-01-03'],
    ])('calcula data de alerta por antecedência %s', (antecedencia, esperado) => {
        const result = reminderAlertService.obterDataAlerta(
            new Date('2026-01-10T12:00:00.000Z'),
            antecedencia
        );
        expect(result).toBe(esperado);
    });

    it('usa 1 dia antes quando a antecedência não é reconhecida', () => {
        const result = reminderAlertService.obterDataAlerta(
            new Date('2026-01-10T12:00:00.000Z'),
            undefined
        );
        expect(result).toBe('2026-01-09');
    });

    it('cria notificações só para lembretes da data de alerta', async () => {
        prisma.lembrete.findMany.mockResolvedValue([
            {
                id: 'l1',
                usuarioId: 'u1',
                titulo: 'Conta 1',
                valor: 100,
                dataVencimento: '2026-01-11T12:00:00.000Z',
                antecedencia: 'UM_DIA',
                pago: false,
            },
            {
                id: 'l2',
                usuarioId: 'u1',
                titulo: 'Conta 2',
                valor: 50,
                dataVencimento: '2026-01-20T12:00:00.000Z',
                antecedencia: 'UM_DIA',
                pago: false,
            },
        ]);
        notificationService.verificarNotificacaoDuplicadaLembrete.mockResolvedValue(false);
        notificationService.criarNotificacao.mockResolvedValue({ id: 'n1' });

        const result = await reminderAlertService.verificarLembretesENotificar();

        expect(notificationService.criarNotificacao).toHaveBeenCalledTimes(1);
        expect(result).toEqual({ criadas: 1, verificados: 2, dataReferencia: '2026-01-10' });
    });

    it('não duplica a notificação de um lembrete já avisado na data de alerta', async () => {
        prisma.lembrete.findMany.mockResolvedValue([
            {
                id: 'l1',
                usuarioId: 'u1',
                titulo: 'Conta 1',
                valor: 100,
                dataVencimento: '2026-01-13T12:00:00.000Z',
                antecedencia: 'TRES_DIAS',
                pago: false,
            },
        ]);
        notificationService.verificarNotificacaoDuplicadaLembrete.mockResolvedValue(true);

        const result = await reminderAlertService.verificarLembretesENotificar();

        expect(notificationService.verificarNotificacaoDuplicadaLembrete).toHaveBeenCalled();
        expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
        expect(result).toEqual({ criadas: 0, verificados: 1, dataReferencia: '2026-01-10' });
    });
});
