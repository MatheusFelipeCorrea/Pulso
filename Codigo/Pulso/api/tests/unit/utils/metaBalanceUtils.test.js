const {
    calcSugestaoReservaEmergencia,
    MESES_RESERVA_EMERGENCIA_PADRAO,
    calcProgressoMeta,
    calcValorMensalSugerido,
    diffMesesAte,
    inferirTipoMeta,
    metaEstaVencida,
    podeReceberAporte,
    estaConcluida,
} = require('../../../src/utils/metaBalanceUtils');

describe('metaBalanceUtils#calcSugestaoReservaEmergencia', () => {
    it('multiplica o gasto médio mensal pela quantidade padrão de meses', () => {
        expect(calcSugestaoReservaEmergencia(1000)).toBe(1000 * MESES_RESERVA_EMERGENCIA_PADRAO);
    });

    it('aceita uma quantidade de meses customizada', () => {
        expect(calcSugestaoReservaEmergencia(1000, 3)).toBe(3000);
        expect(calcSugestaoReservaEmergencia(1000, 12)).toBe(12000);
    });

    it('nunca retorna um valor negativo mesmo com entradas inválidas', () => {
        expect(calcSugestaoReservaEmergencia(-500, 6)).toBe(0);
        expect(calcSugestaoReservaEmergencia(1000, -3)).toBe(1000);
        expect(calcSugestaoReservaEmergencia(null)).toBe(0);
    });
});

describe('metaBalanceUtils — progresso, sugestão mensal e vencimento (PULSO-TASK-227)', () => {
    beforeAll(() => {
        jest.useFakeTimers();
        // 10/06/2026 09:00 em São Paulo
        jest.setSystemTime(new Date('2026-06-10T12:00:00.000Z'));
    });

    afterAll(() => {
        jest.useRealTimers();
    });

    describe('calcProgressoMeta', () => {
        it('calcula acumulado, restante e percentual com 2 casas', () => {
            expect(calcProgressoMeta({ valorAlvo: '3000', valorAtual: '1000' })).toEqual({
                valorAlvo: 3000,
                valorAtual: 1000,
                valorRestante: 2000,
                percentual: 33.33,
            });
        });

        it('limita o percentual a 100% e o restante a zero', () => {
            expect(calcProgressoMeta({ valorAlvo: 100, valorAtual: 150 })).toMatchObject({
                valorRestante: 0,
                percentual: 100,
            });
        });

        it('valor alvo zero resulta em 0%', () => {
            expect(calcProgressoMeta({ valorAlvo: 0, valorAtual: 0 }).percentual).toBe(0);
        });
    });

    describe('diffMesesAte e inferirTipoMeta', () => {
        it('conta meses inteiros até o prazo, com mínimo de 1', () => {
            expect(diffMesesAte(new Date('2026-12-10T12:00:00.000Z'))).toBe(6);
            expect(diffMesesAte(new Date('2026-12-09T12:00:00.000Z'))).toBe(5);
            expect(diffMesesAte(new Date('2026-06-20T12:00:00.000Z'))).toBe(1);
        });

        it('até 6 meses é CURTO_PRAZO; acima, LONGO_PRAZO', () => {
            expect(inferirTipoMeta(new Date('2026-12-10T12:00:00.000Z'))).toBe('CURTO_PRAZO');
            expect(inferirTipoMeta(new Date('2027-01-10T12:00:00.000Z'))).toBe('LONGO_PRAZO');
        });
    });

    describe('calcValorMensalSugerido (RN-067)', () => {
        it('divide o restante pelos meses até o prazo', () => {
            const meta = { valorAlvo: 1200, valorAtual: 0, prazo: new Date('2026-12-10T12:00:00.000Z') };
            expect(calcValorMensalSugerido(meta)).toBe(200);
        });

        it('retorna zero quando a meta já foi atingida', () => {
            const meta = { valorAlvo: 500, valorAtual: 500, prazo: new Date('2026-12-10T12:00:00.000Z') };
            expect(calcValorMensalSugerido(meta)).toBe(0);
        });

        it('prazo vencido usa o mínimo de 1 mês (sugere o restante inteiro)', () => {
            const meta = { valorAlvo: 500, valorAtual: 100, prazo: new Date('2026-01-10T12:00:00.000Z') };
            expect(calcValorMensalSugerido(meta)).toBe(400);
        });
    });

    describe('metaEstaVencida (RN-068)', () => {
        it('meta ativa ou pausada com prazo anterior a hoje está vencida', () => {
            expect(metaEstaVencida({ status: 'ATIVA', prazo: new Date('2026-06-09T12:00:00.000Z') })).toBe(true);
            expect(metaEstaVencida({ status: 'PAUSADA', prazo: new Date('2026-06-09T12:00:00.000Z') })).toBe(true);
        });

        it('prazo hoje ou futuro não está vencido', () => {
            expect(metaEstaVencida({ status: 'ATIVA', prazo: new Date('2026-06-10T12:00:00.000Z') })).toBe(false);
            expect(metaEstaVencida({ status: 'ATIVA', prazo: new Date('2026-07-10T12:00:00.000Z') })).toBe(false);
        });

        it('meta concluída ou cancelada nunca está vencida', () => {
            const prazo = new Date('2026-01-01T12:00:00.000Z');
            expect(metaEstaVencida({ status: 'CONCLUIDA', prazo })).toBe(false);
            expect(metaEstaVencida({ status: 'CANCELADA', prazo })).toBe(false);
        });
    });

    it('só meta ATIVA recebe aporte; concluída pelo status ou pelo valor', () => {
        expect(podeReceberAporte({ status: 'ATIVA' })).toBe(true);
        expect(podeReceberAporte({ status: 'PAUSADA' })).toBe(false);
        expect(estaConcluida({ status: 'CONCLUIDA', valorAlvo: 100, valorAtual: 0 })).toBe(true);
        expect(estaConcluida({ status: 'ATIVA', valorAlvo: 100, valorAtual: 100 })).toBe(true);
        expect(estaConcluida({ status: 'ATIVA', valorAlvo: 100, valorAtual: 99 })).toBe(false);
    });
});
