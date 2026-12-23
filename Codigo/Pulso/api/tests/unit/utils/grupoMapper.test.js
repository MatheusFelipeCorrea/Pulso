const { mapViagemGrupo } = require('../../../src/utils/grupoMapper');

const ana = { id: 'ana', nome: 'Ana', urlAvatar: null };
const bia = { id: 'bia', nome: 'Bia', urlAvatar: null };

const viagemBase = (overrides = {}) => ({
    id: 'vg-1',
    destino: 'Nova York',
    destinoMeta: null,
    moeda: 'USD',
    dataPrevista: new Date('2027-07-01T12:00:00.000Z'),
    despesas: [],
    ...overrides,
});

describe('grupoMapper.mapViagemGrupo — PULSO-TASK-234 (PRD-11)', () => {
    const rates = { USD: { code: 'USD', bid: 5 } };

    it('converte cada pretensão conforme a moedaValor e soma por membro', () => {
        const viagem = viagemBase({
            despesas: [
                { id: 'd1', categoria: 'HOSPEDAGEM', valorEstimado: '500.00', moedaValor: 'BRL', adicionadoPor: ana },
                { id: 'd2', categoria: 'PASSEIOS', valorEstimado: '100.00', moedaValor: 'USD', adicionadoPor: bia },
            ],
        });

        const result = mapViagemGrupo(viagem, { rates });

        expect(result.totalGrupo).toBe('1000.00');
        expect(result.totalGrupoMoeda).toBe('200.00');
        expect(result.cotacaoIndisponivel).toBe(false);
        expect(result.membros[0]).toMatchObject({ usuarioId: 'ana', total: '500.00', totalMoeda: '100.00' });
        expect(result.membros[0].despesas[0]).toMatchObject({
            moedaValor: 'BRL',
            valorEstimado: '500.00',
            valorBrl: '500.00',
            valorMoeda: '100.00',
        });
        expect(result.membros[1].despesas[0]).toMatchObject({
            moedaValor: 'USD',
            valorBrl: '500.00',
            valorMoeda: '100.00',
        });
    });

    it('dados legados sem cotação continuam com os totais em BRL de antes', () => {
        const viagem = viagemBase({
            despesas: [
                { id: 'd1', categoria: 'HOSPEDAGEM', valorEstimado: '300.00', adicionadoPor: ana },
                { id: 'd2', categoria: 'PASSEIOS', valorEstimado: '200.00', adicionadoPor: ana },
            ],
        });

        const result = mapViagemGrupo(viagem);

        expect(result.totalGrupo).toBe('500.00');
        expect(result.membros[0].total).toBe('500.00');
        expect(result.membros[0].despesas[0].moedaValor).toBe('BRL');
        expect(result.cotacaoIndisponivel).toBe(false);
    });

    it('sem cotação marca cotacaoIndisponivel e não inventa valor em BRL', () => {
        const viagem = viagemBase({
            despesas: [
                { id: 'd1', categoria: 'HOSPEDAGEM', valorEstimado: '500.00', moedaValor: 'BRL', adicionadoPor: ana },
                { id: 'd2', categoria: 'PASSEIOS', valorEstimado: '100.00', moedaValor: 'USD', adicionadoPor: bia },
            ],
        });

        const result = mapViagemGrupo(viagem, { rates: {} });

        expect(result.cotacaoIndisponivel).toBe(true);
        expect(result.totalGrupo).toBe('500.00');
        expect(result.totalGrupoMoeda).toBeNull();
        expect(result.membros[1]).toMatchObject({ total: '0.00', totalMoeda: '100.00' });
        expect(result.membros[1].despesas[0].valorBrl).toBeNull();
    });
});
