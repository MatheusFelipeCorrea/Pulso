const { diasUteisRestantesNoMes } = require('../../../src/utils/resourceBalanceUtils');

describe('diasUteisRestantesNoMes — "hoje" no fuso do app (PULSO-TASK-235, BUG-21)', () => {
    const tzOriginal = process.env.TZ;

    beforeEach(() => {
        process.env.TZ = 'UTC';
    });

    afterEach(() => {
        process.env.TZ = tzOriginal;
        jest.useRealTimers();
    });

    it('31/03 23:30 em SP (01/04 02:30 UTC): resta só o dia 31 (terça) de março', () => {
        jest.useFakeTimers().setSystemTime(new Date('2026-04-01T02:30:00.000Z'));

        expect(diasUteisRestantesNoMes(new Date(2026, 2, 1))).toBe(1);
    });

    it('conta os dias úteis a partir do dia informado', () => {
        // 23/03/2026 é segunda: 23–27 e 30–31 = 7 dias úteis
        expect(diasUteisRestantesNoMes(new Date(2026, 2, 1), '2026-03-23')).toBe(7);
    });

    it('nunca retorna menos que 1', () => {
        // 31/01/2026 é sábado e encerra o mês: zero dias úteis vira 1
        expect(diasUteisRestantesNoMes(new Date(2026, 0, 1), '2026-01-31')).toBe(1);
    });
});
