const {
    simularCompra,
    textoDaSimulacao,
    validarCompra,
    baseDoContexto,
    parcelaDe,
} = require('../../../../src/services/chatbot/purchaseSimulationService');

const BASE = { sobraMensal: 1000, rendaMensal: 4000 };

describe('purchaseSimulationService (PULSO-TASK-278)', () => {
    it('à vista: parcela = valor, sem juros', () => {
        const r = simularCompra({ valor: 500 }, BASE);
        expect(r).toMatchObject({ parcela: 500, total: 500, jurosTotal: 0, parcelas: 1, veredito: 'CABE' });
        expect(r.percentualDaSobra).toBe(50);
        expect(r.comprometimento).toBe(12.5);
        expect(r.mesesParaJuntar).toBe(1);
    });

    it('parcelado sem juros divide o valor', () => {
        const r = simularCompra({ valor: 3000, parcelas: 10 }, BASE);
        expect(r.parcela).toBe(300);
        expect(r.total).toBe(3000);
        expect(r.mesesParaJuntar).toBe(3);
        expect(r.veredito).toBe('CABE');
    });

    it('parcelado com juros usa a tabela Price', () => {
        expect(parcelaDe(1000, 12, 2)).toBeCloseTo(94.56, 2);
        const r = simularCompra({ valor: 1000, parcelas: 12, jurosMensal: 2 }, BASE);
        expect(r.parcela).toBe(94.56);
        expect(r.total).toBeCloseTo(1134.72, 1);
        expect(r.jurosTotal).toBeGreaterThan(130);
    });

    it('Apertado quando a parcela passa de 70% da sobra', () => {
        const r = simularCompra({ valor: 800 }, BASE);
        expect(r.parcela).toBe(800);
        expect(r.veredito).toBe('APERTADO');
    });

    it('Apertado quando compromete mais de 30% da renda mesmo cabendo na sobra', () => {
        const r = simularCompra({ valor: 1300 }, { sobraMensal: 2000, rendaMensal: 4000 });
        expect(r.percentualDaSobra).toBe(65);
        expect(r.comprometimento).toBe(32.5);
        expect(r.veredito).toBe('APERTADO');
    });

    it('Não cabe quando a parcela passa da sobra', () => {
        expect(simularCompra({ valor: 1200 }, BASE).veredito).toBe('NAO_CABE');
    });

    it('Não cabe com sobra negativa, sem calcular quantos meses para juntar', () => {
        const r = simularCompra({ valor: 100 }, { sobraMensal: -300, rendaMensal: 2000 });
        expect(r.veredito).toBe('NAO_CABE');
        expect(r.mesesParaJuntar).toBeNull();
        expect(r.percentualDaSobra).toBeNull();
    });

    it('sem histórico nenhum não dá veredito', () => {
        const r = simularCompra({ valor: 100 }, { sobraMensal: 0, rendaMensal: 0 });
        expect(r.veredito).toBe('SEM_BASE');
        expect(textoDaSimulacao(r)).toMatch(/pelo menos um mês/);
    });

    it('o texto mostra veredito, parcela e meses para juntar', () => {
        const texto = textoDaSimulacao(simularCompra({ valor: 3000, parcelas: 10 }, BASE));
        expect(texto).toContain('Cabe no seu orçamento.');
        expect(texto).toContain('10x de');
        expect(texto).toContain('3 meses');
    });

    describe('validarCompra', () => {
        it('aceita e normaliza', () => {
            expect(validarCompra({ valor: 100 })).toEqual({ compra: { valor: 100, parcelas: 1, jurosMensal: 0 } });
        });

        it.each([
            [{ valor: null }, /valor da compra/],
            [{ valor: 0 }, /valor da compra/],
            [{ valor: 20_000_000 }, /valor da compra/],
            [{ valor: 100, parcelas: 0 }, /parcelas/],
            [{ valor: 100, parcelas: 2.5 }, /parcelas/],
            [{ valor: 100, parcelas: 500 }, /parcelas/],
            [{ valor: 100, jurosMensal: -1 }, /juros/],
            [{ valor: 100, jurosMensal: 99 }, /juros/],
        ])('rejeita %j', (entrada, regex) => {
            expect(validarCompra(entrada).erro).toMatch(regex);
        });
    });

    describe('baseDoContexto', () => {
        const contexto = (receitas, despesas, extra = {}) => ({
            mes: '2026-12',
            mesAtual: true,
            diasNoMes: 31,
            diasDecorridos: 20,
            resumo: { receitas: 0, despesas: 0 },
            serie: [
                { mes: '2026-09', receitas, despesas },
                { mes: '2026-10', receitas, despesas },
                { mes: '2026-11', receitas, despesas },
                { mes: '2026-12', receitas: 0, despesas: 0 },
            ],
            perfil: {},
            ...extra,
        });

        it('média dos 3 meses anteriores', () => {
            expect(baseDoContexto(contexto(4000, 3000))).toEqual({ sobraMensal: 1000, rendaMensal: 4000 });
        });

        it('sem receita usa a renda planejada do perfil', () => {
            expect(baseDoContexto(contexto(0, 1000, { perfil: { rendaMensalPlanejada: 2500 } }))).toEqual({
                sobraMensal: 1500,
                rendaMensal: 2500,
            });
        });
    });
});
