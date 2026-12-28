const { interpretarLancamentos, interpretarSimulacao, lerValor } = require('../../../../src/services/chatbot/quickAddParser');

const HOJE = '2026-12-24';
const ler = (texto) => interpretarLancamentos(texto, { hoje: HOJE });

describe('quickAddParser (PULSO-TASK-271/276)', () => {
    describe('lerValor', () => {
        it.each([
            ['45', 45],
            ['32,90', 32.9],
            ['1.500,50', 1500.5],
            ['1.500', 1500],
            ['12.5', 12.5],
            ['1500', 1500],
        ])('%s → %s', (entrada, esperado) => {
            expect(lerValor(entrada)).toBe(esperado);
        });
    });

    describe('interpretarLancamentos', () => {
        it('despesa simples: "gastei 45 no almoço"', () => {
            expect(ler('gastei 45 no almoço')).toEqual({
                itens: [{ tipo: 'DESPESA', valor: 45, descricao: 'Almoço', data: HOJE, recurso: 'DINHEIRO' }],
                ignorados: 0,
            });
        });

        it('receita: "recebi 1500 de salário"', () => {
            const { itens } = ler('recebi 1500 de salário');
            expect(itens).toEqual([{ tipo: 'RECEITA', valor: 1500, descricao: 'Salário', data: HOJE, recurso: 'DINHEIRO' }]);
        });

        it('valor com vírgula e recurso: "paguei 32,90 de uber no VR"', () => {
            const { itens } = ler('paguei 32,90 de uber no VR');
            expect(itens[0]).toMatchObject({ tipo: 'DESPESA', valor: 32.9, descricao: 'Uber', recurso: 'VR' });
        });

        it('aceita R$, milhar e "ontem"', () => {
            const { itens } = ler('ontem gastei R$ 1.250,00 no aluguel');
            expect(itens[0]).toMatchObject({ valor: 1250, descricao: 'Aluguel', data: '2026-12-23' });
        });

        it('anteontem e "dia 10"', () => {
            expect(ler('gastei 20 no café anteontem').itens[0].data).toBe('2026-12-22');
            expect(ler('gastei 20 no café dia 10').itens[0].data).toBe('2026-12-10');
            // dia ainda não chegado neste mês: usa o mês anterior
            expect(ler('gastei 20 no café dia 28').itens[0].data).toBe('2026-11-28');
        });

        it('reconhece vale alimentação e transporte por extenso', () => {
            expect(ler('gastei 30 no mercado no vale alimentação').itens[0].recurso).toBe('VA');
            expect(ler('gastei 5 de ônibus no vale transporte').itens[0].recurso).toBe('VT');
        });

        it('vários lançamentos numa mensagem (separados por "e", vírgula e ponto e vírgula)', () => {
            const { itens, ignorados } = ler('gastei 30 no almoço e 15 no café, 8,50 de ônibus; recebi 100 de reembolso');
            expect(itens.map((i) => [i.tipo, i.valor, i.descricao])).toEqual([
                ['DESPESA', 30, 'Almoço'],
                ['DESPESA', 15, 'Café'],
                ['DESPESA', 8.5, 'Ônibus'],
                ['RECEITA', 100, 'Reembolso'],
            ]);
            expect(ignorados).toBe(0);
        });

        it('a vírgula decimal não separa itens', () => {
            expect(ler('gastei 32,90 no mercado').itens).toHaveLength(1);
        });

        it('trecho sem valor continua a descrição anterior', () => {
            const { itens } = ler('gastei 60 em pizza e bebida');
            expect(itens).toHaveLength(1);
            expect(itens[0].descricao).toBe('Pizza e bebida');
        });

        it('aceita no máximo 5 itens e conta os ignorados', () => {
            const { itens, ignorados } = ler('gastei 1 a, 2 b, 3 c, 4 d, 5 e, 6 f, 7 g');
            expect(itens).toHaveLength(5);
            expect(ignorados).toBe(2);
        });

        it('não confunde data com valor (DEV-1-08)', () => {
            expect(ler('dia 10 gastei 50 no mercado').itens).toEqual([
                expect.objectContaining({ valor: 50, descricao: 'Mercado', data: '2026-12-10' }),
            ]);
            expect(ler('gastei 50 no mercado, dia 10').itens).toEqual([
                expect.objectContaining({ valor: 50, descricao: 'Mercado', data: '2026-12-10' }),
            ]);
        });

        it('o primeiro verbo define o tipo e o benefício fica no item (DEV-1-08)', () => {
            expect(ler('paguei 100 de salário da diarista').itens[0].tipo).toBe('DESPESA');
            expect(ler('gastei 30 no almoço no VR e 20 no uber').itens.map((i) => i.recurso)).toEqual(['VR', 'DINHEIRO']);
            expect(ler('gastei 2 mil no aluguel').itens[0]).toMatchObject({ valor: 2000, descricao: 'Aluguel' });
        });

        it.each([
            ['quanto gastei nos últimos 7 dias'],
            ['quanto gastei com alimentação este mês?'],
            ['qual meu saldo'],
            ['gastei muito esse mês'],
            ['45 reais'],
            [''],
            [null],
        ])('não trata %j como lançamento', (texto) => {
            expect(ler(texto).itens).toEqual([]);
        });
    });

    describe('interpretarSimulacao', () => {
        it('valor, parcelas e juros', () => {
            expect(interpretarSimulacao('posso comprar um celular de R$ 3.000 em 10x com juros de 2,5%?')).toEqual({
                valor: 3000,
                parcelas: 10,
                jurosMensal: 2.5,
            });
        });

        it('à vista quando não há parcelas', () => {
            expect(interpretarSimulacao('consigo comprar uma tv de 2500?')).toEqual({ valor: 2500, parcelas: 1, jurosMensal: 0 });
        });

        it('"12 vezes" e "parcelas"', () => {
            expect(interpretarSimulacao('simula compra de 1200 em 12 parcelas')).toMatchObject({ valor: 1200, parcelas: 12 });
            expect(interpretarSimulacao('posso parcelar 900 em 3 vezes')).toMatchObject({ valor: 900, parcelas: 3 });
        });

        it('escolhe o valor certo da compra (DEV-1-05)', () => {
            expect(interpretarSimulacao('posso comprar um iPhone 15 de 5000 em 10x?')).toMatchObject({ valor: 5000, parcelas: 10 });
            expect(interpretarSimulacao('posso comprar uma moto de 15 mil?').valor).toBe(15000);
            expect(interpretarSimulacao('posso pagar o aluguel dia 10?').valor).toBeNull();
            expect(interpretarSimulacao('posso comprar uma tv de 2000 com 2% de desconto?')).toMatchObject({ valor: 2000, jurosMensal: 0 });
            expect(interpretarSimulacao('posso comprar galaxy 24 256?').valor).toBeNull();
        });

        it('devolve valor nulo quando a frase não traz valor', () => {
            expect(interpretarSimulacao('posso comprar um carro?')).toMatchObject({ valor: null });
        });

        it('ignora frases que não são simulação', () => {
            expect(interpretarSimulacao('quanto gastei este mês?')).toBeNull();
            expect(interpretarSimulacao('gastei 45 no almoço')).toBeNull();
        });
    });
});
