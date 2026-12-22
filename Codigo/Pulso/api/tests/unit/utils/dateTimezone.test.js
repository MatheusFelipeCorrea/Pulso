const {
    TIMEZONE,
    HORA_PADRAO_LEMBRETE,
    formatDateOnly,
    parseVencimentoDate,
    addDays,
    startOfDayInTimezone,
    endOfDayInTimezone,
    todayInTimezone,
    monthRangeInTimezone,
} = require('../../../src/utils/dateTimezone');

describe('dateTimezone', () => {
    afterEach(() => {
        jest.useRealTimers();
    });

    it('expõe constantes esperadas', () => {
        expect(TIMEZONE).toBe('America/Sao_Paulo');
        expect(HORA_PADRAO_LEMBRETE).toBe(10);
    });

    it('formatDateOnly retorna data no padrão YYYY-MM-DD', () => {
        const result = formatDateOnly('2026-01-02T12:00:00.000Z');
        expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(result).toBe('2026-01-02');
    });

    it('parseVencimentoDate fixa horário em 12:00:00.000Z', () => {
        const result = parseVencimentoDate('2026-01-02T12:00:00.000Z');
        expect(result.toISOString()).toBe('2026-01-02T12:00:00.000Z');
    });

    it('addDays adiciona dias mantendo referência de meio-dia UTC', () => {
        const result = addDays('2026-01-02T12:00:00.000Z', 2);
        expect(result.toISOString()).toBe('2026-01-04T12:00:00.000Z');
    });

    it('startOfDayInTimezone retorna início do dia em America/Sao_Paulo', () => {
        const result = startOfDayInTimezone('2026-01-02T12:00:00.000Z');
        expect(result.toISOString()).toBe('2026-01-02T03:00:00.000Z');
    });

    it('startOfDayInTimezone preserva string YYYY-MM-DD sem deslocar para o dia anterior', () => {
        const result = startOfDayInTimezone('2026-08-01');
        expect(result.toISOString()).toBe('2026-08-01T03:00:00.000Z');
    });

    it('endOfDayInTimezone preserva string YYYY-MM-DD', () => {
        const result = endOfDayInTimezone('2026-08-31');
        expect(result.toISOString()).toBe('2026-09-01T02:59:59.999Z');
    });

    it('transação de 31/jul fica fora do filtro que começa em 01/ago', () => {
        const julho = parseVencimentoDate('2026-07-31');
        const inicioAgosto = startOfDayInTimezone('2026-08-01');
        expect(julho >= inicioAgosto).toBe(false);
    });

    it('endOfDayInTimezone retorna fim do dia em America/Sao_Paulo', () => {
        const result = endOfDayInTimezone('2026-01-02T12:00:00.000Z');
        expect(result.toISOString()).toMatch(/^2026-01-0[23]T02:59:59\.999Z$/);
    });

    it('todayInTimezone acompanha relógio atual', () => {
        jest.useFakeTimers().setSystemTime(new Date('2026-09-10T12:00:00.000Z'));
        expect(todayInTimezone()).toBe(formatDateOnly(new Date()));
    });

    describe('monthRangeInTimezone (BUG-21)', () => {
        const tzOriginal = process.env.TZ;

        afterEach(() => {
            process.env.TZ = tzOriginal;
        });

        it('retorna o mês civil no fuso do app independentemente do fuso do servidor', () => {
            for (const tz of ['UTC', 'America/Sao_Paulo', 'Asia/Tokyo']) {
                process.env.TZ = tz;
                const { inicio, fim } = monthRangeInTimezone(2026, 2);
                expect(inicio.toISOString()).toBe('2026-02-01T03:00:00.000Z');
                expect(fim.toISOString()).toBe('2026-03-01T02:59:59.999Z');
            }
        });

        it('aceita estouro de mês para trás e para frente', () => {
            expect(monthRangeInTimezone(2026, 0).inicio.toISOString()).toBe('2025-12-01T03:00:00.000Z');
            expect(monthRangeInTimezone(2026, -2).inicio.toISOString()).toBe('2025-10-01T03:00:00.000Z');
            expect(monthRangeInTimezone(2026, 13).fim.toISOString()).toBe('2027-02-01T02:59:59.999Z');
        });

        it('inclui o último dia do mês e exclui o primeiro do mês seguinte', () => {
            const { inicio, fim } = monthRangeInTimezone(2026, 7);
            const dia31 = parseVencimentoDate('2026-07-31');
            const dia1Agosto = parseVencimentoDate('2026-08-01');
            expect(dia31 >= inicio && dia31 <= fim).toBe(true);
            expect(dia1Agosto <= fim).toBe(false);
        });
    });
});
