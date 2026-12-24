const {
    resolverPeriodo,
    diasConsiderados,
    somarMeses,
} = require('../../../src/services/reportPeriodService');

describe('reportPeriodService', () => {
    afterEach(() => jest.useRealTimers());

    it('somarMeses atravessa a virada de ano nos dois sentidos', () => {
        expect(somarMeses('2026-12', 1)).toBe('2027-01');
        expect(somarMeses('2026-01', -1)).toBe('2025-12');
        expect(somarMeses('2026-03', -14)).toBe('2025-01');
    });

    it('somarMeses nunca gera mês malformado, mesmo em anos muito antigos', () => {
        // Resto negativo do `%` gerava meses como "-1--2"; o mês precisa ficar sempre entre 01 e 12.
        ['0001-03', '0000-03', '0000-01'].forEach((mes) => {
            [-1, -5, -14, -30].forEach((n) => expect(somarMeses(mes, n)).toMatch(/-(0[1-9]|1[0-2])$/));
        });
    });

    it('sem query usa o mês atual em São Paulo (não o UTC do servidor)', () => {
        jest.useFakeTimers().setSystemTime(new Date('2027-01-01T02:30:00Z'));
        const periodo = resolverPeriodo();
        expect(periodo.tipo).toBe('mes');
        expect(periodo.meses).toEqual(['2026-12']);
        expect(periodo.rotulo).toBe('Dezembro/2026');
    });

    it('periodo=mes: anterior é o mês anterior e o gráfico mostra 6 meses', () => {
        const periodo = resolverPeriodo({ periodo: 'mes', mes: '2026-02' });
        expect(periodo.inicioData).toBe('2026-02-01');
        expect(periodo.fimData).toBe('2026-02-28');
        expect(periodo.anterior.meses).toEqual(['2026-01']);
        expect(periodo.grafico.meses).toEqual([
            '2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02',
        ]);
    });

    it('periodo=3m termina no mês informado e compara com os 3 meses anteriores', () => {
        const periodo = resolverPeriodo({ periodo: '3m', mes: '2026-12' });
        expect(periodo.meses).toEqual(['2026-10', '2026-11', '2026-12']);
        expect(periodo.anterior.meses).toEqual(['2026-07', '2026-08', '2026-09']);
        expect(periodo.grafico.meses).toEqual(periodo.meses);
        expect(periodo.rotulo).toBe('Out/2026 a Dez/2026');
    });

    it('periodo=12m atravessa o ano', () => {
        const periodo = resolverPeriodo({ periodo: '12m', mes: '2026-03' });
        expect(periodo.meses[0]).toBe('2025-04');
        expect(periodo.anterior.meses[0]).toBe('2024-04');
        expect(periodo.anterior.meses[11]).toBe('2025-03');
    });

    it('periodo=ano usa janeiro a dezembro e compara com o ano anterior', () => {
        const periodo = resolverPeriodo({ periodo: 'ano', ano: '2026' });
        expect(periodo.inicioData).toBe('2026-01-01');
        expect(periodo.fimData).toBe('2026-12-31');
        expect(periodo.rotulo).toBe('2026');
        expect(periodo.anterior.rotulo).toBe('2025');
    });

    it('limites do mês ficam no fuso de São Paulo (03:00 UTC)', () => {
        const periodo = resolverPeriodo({ mes: '2026-12' });
        expect(periodo.inicio.toISOString()).toBe('2026-12-01T03:00:00.000Z');
        expect(periodo.fim.toISOString()).toBe('2027-01-01T02:59:59.999Z');
    });

    it('período inválido lança 400', () => {
        expect(() => resolverPeriodo({ periodo: '2m' })).toThrow(
            expect.objectContaining({ statusCode: 400 })
        );
    });

    describe('diasConsiderados', () => {
        const dezembro = resolverPeriodo({ mes: '2026-12' });

        it('período passado conta todos os dias', () => {
            expect(diasConsiderados(dezembro, '2027-02-10')).toBe(31);
        });

        it('período em andamento conta até hoje', () => {
            expect(diasConsiderados(dezembro, '2026-12-10')).toBe(10);
        });
    });
});
