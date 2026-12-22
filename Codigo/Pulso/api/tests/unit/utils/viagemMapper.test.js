const { mapViagem, calcTotaisViagem } = require('../../../src/utils/viagemMapper');

const viagemBase = (overrides = {}) => ({
    id: 'via-1',
    destino: 'Nova York',
    destinoMeta: null,
    moeda: 'USD',
    dataPrevista: new Date('2027-07-01T12:00:00.000Z'),
    metaId: null,
    meta: null,
    despesas: [],
    observacoes: [],
    criadoEm: new Date('2026-01-01T12:00:00.000Z'),
    atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
    ...overrides,
});

describe('viagemMapper — PULSO-TASK-215 (PRD-11)', () => {
    const rates = { USD: { code: 'USD', bid: 5 } };

    it('converte pretensão legada (BRL) para a moeda local e nova (local) para BRL', () => {
        const viagem = viagemBase({
            despesas: [
                { id: 'd1', categoria: 'HOSPEDAGEM', descricao: null, valorEstimado: '500.00', moedaValor: 'BRL' },
                { id: 'd2', categoria: 'PASSEIOS', descricao: null, valorEstimado: '100.00', moedaValor: 'USD' },
            ],
        });

        const result = mapViagem(viagem, { rates });

        expect(result.despesas[0]).toMatchObject({ moedaValor: 'BRL', valorBrl: '500.00', valorMoeda: '100.00' });
        expect(result.despesas[1]).toMatchObject({ moedaValor: 'USD', valorBrl: '500.00', valorMoeda: '100.00' });
        expect(result.totalBrl).toBe('1000.00');
        expect(result.totalMoeda).toBe('200.00');
        expect(result.cotacaoIndisponivel).toBe(false);
    });

    it('trata registro sem moedaValor como BRL (compatível com dados existentes)', () => {
        const viagem = viagemBase({
            moeda: 'BRL',
            despesas: [{ id: 'd1', categoria: 'OUTROS', descricao: null, valorEstimado: '80.50' }],
        });

        const result = mapViagem(viagem);

        expect(result.despesas[0].moedaValor).toBe('BRL');
        expect(result.totalBrl).toBe('80.50');
        expect(result.totalMoeda).toBe('80.50');
        expect(result.cotacaoIndisponivel).toBe(false);
    });

    it('sem cotação não derruba: marca cotacaoIndisponivel e soma só o que é conversível', () => {
        const viagem = viagemBase({
            despesas: [
                { id: 'd1', categoria: 'HOSPEDAGEM', descricao: null, valorEstimado: '500.00', moedaValor: 'BRL' },
                { id: 'd2', categoria: 'PASSEIOS', descricao: null, valorEstimado: '100.00', moedaValor: 'USD' },
            ],
        });

        const result = mapViagem(viagem, { rates: {} });

        expect(result.despesas[1]).toMatchObject({ valorBrl: null, valorMoeda: '100.00' });
        expect(result.despesas[0]).toMatchObject({ valorBrl: '500.00', valorMoeda: null });
        expect(result.totalBrl).toBe('500.00');
        expect(result.totalMoeda).toBeNull();
        expect(result.cotacaoIndisponivel).toBe(true);
    });

    it('converte pretensão em moeda diferente da atual da viagem via BRL', () => {
        const totais = calcTotaisViagem(
            [{ valorEstimado: '100.00', moedaValor: 'EUR' }],
            'USD',
            { EUR: { bid: 6 }, USD: { bid: 5 } }
        );

        expect(totais).toEqual({ totalBrl: 600, totalMoeda: 120, cotacaoIndisponivel: false });
    });
});
