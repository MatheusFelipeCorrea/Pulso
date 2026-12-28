const {
    analisar,
    calcularScore,
    calcularProjecoes,
    baseDaProjecao,
    montarAlertas,
    diaQueRecursoAcaba,
    textosPorRegras,
    comentarioCategoriaPorRegras,
} = require('../../../../src/services/insights/insightAnalysis');
const { contextoPadrao, META_VIAGEM, transacoesPadrao, tx } = require('../../../helpers/insightFixtures');

describe('insightAnalysis', () => {
    it('score usa a mesma fórmula do Dashboard', () => {
        const resultado = calcularScore(contextoPadrao());

        expect(resultado.score).toBeGreaterThan(0);
        expect(resultado).toEqual(expect.objectContaining({ label: expect.any(String), checklist: expect.any(Array) }));
    });

    describe('projeções', () => {
        it('usa a média dos 3 meses fechados como base no mês em andamento', () => {
            const base = baseDaProjecao(contextoPadrao());

            expect(base.mesesConsiderados).toEqual(['2026-09', '2026-10', '2026-11']);
            expect(base.receitaMedia).toBe(5000);
            expect(base.despesaMedia).toBe(1939.9);
        });

        it('gera 3 cenários em 3, 6 e 12 meses', () => {
            const { cenarios, saldoInicial } = calcularProjecoes(contextoPadrao());
            const [otimista, atual, pessimista] = cenarios;

            expect(cenarios.map((c) => c.id)).toEqual(['otimista', 'atual', 'pessimista']);
            expect(atual.saldoMensal).toBe(3060.1);
            expect(atual.horizontes.map((h) => h.meses)).toEqual([3, 6, 12]);
            expect(atual.horizontes[0].saldo).toBeCloseTo(saldoInicial + 3060.1 * 3, 2);
            expect(otimista.saldoMensal).toBeGreaterThan(atual.saldoMensal);
            expect(pessimista.saldoMensal).toBeLessThan(atual.saldoMensal);
        });

        it('calcula em quantos dias o saldo fica negativo quando o ritmo é deficitário', () => {
            const deficit = [
                tx('2026-12-05', 'RECEITA', 1000, 'Salário'),
                ...['2026-09', '2026-10', '2026-11'].flatMap((mes) => [
                    tx(`${mes}-05`, 'RECEITA', 1000, 'Salário'),
                    tx(`${mes}-10`, 'DESPESA', 2000, 'Aluguel', 'c-mor'),
                ]),
            ];
            const contexto = contextoPadrao({
                transacoesPeriodo: deficit,
                transacoesSaldo: [{ tipo: 'RECEITA', recurso: 'DINHEIRO', recursoDestino: null, valor: 3000 }],
            });
            const { diasAteNegativo } = calcularProjecoes(contexto);

            expect(diasAteNegativo).toBe(90);
        });

        it('saldo já negativo retorna 0 dias; saldo mensal positivo retorna null', () => {
            expect(calcularProjecoes(contextoPadrao()).diasAteNegativo).toBeNull();
            const contexto = contextoPadrao({
                transacoesPeriodo: [tx('2026-11-10', 'DESPESA', 500, 'Aluguel', 'c-mor')],
                transacoesSaldo: [{ tipo: 'DESPESA', recurso: 'DINHEIRO', recursoDestino: null, valor: 100 }],
            });
            expect(calcularProjecoes(contexto).diasAteNegativo).toBe(0);
        });

        it('sem meses fechados no histórico estima pelo ritmo do mês corrente', () => {
            const contexto = contextoPadrao({ transacoesPeriodo: [tx('2026-12-05', 'DESPESA', 300, 'Mercado', 'c-ali')] });
            const base = baseDaProjecao(contexto);

            expect(base.mesesConsiderados).toEqual(['2026-12']);
            expect(base.despesaMedia).toBe(620);
        });
    });

    describe('alertas', () => {
        const orcamento = [
            { categoriaId: 'c-laz', categoriaNome: 'Lazer', limiteValor: 200, gastoValor: 250, percentualUsado: 125 },
            { categoriaId: 'c-ali', categoriaNome: 'Alimentação', limiteValor: 800, gastoValor: 700, percentualUsado: 87.5 },
        ];

        it('avisa orçamento estourado e perto do limite, ordenando por severidade', () => {
            const contexto = contextoPadrao({ orcamento });
            const alertas = montarAlertas(contexto, calcularProjecoes(contexto));

            expect(alertas[0]).toMatchObject({ tipo: 'ORCAMENTO_ESTOURADO', severidade: 'alta' });
            expect(alertas.map((a) => a.tipo)).toContain('ORCAMENTO_PERTO');
        });

        it('avisa meta vencida e meta que exige mais que a sobra média', () => {
            const vencida = contextoPadrao({ metas: [{ ...META_VIAGEM, vencida: true }] });
            expect(montarAlertas(vencida, calcularProjecoes(vencida)).map((a) => a.tipo)).toContain('META_VENCIDA');

            const apertada = contextoPadrao({ metas: [{ ...META_VIAGEM, valorMensalSugerido: '9000.00' }] });
            expect(montarAlertas(apertada, calcularProjecoes(apertada)).map((a) => a.tipo)).toContain('META_ATRASADA');
        });

        it.each([
            [-10, /já está negativo/],
            [0, /zerado/],
            [5, /menos de um dia/],
        ])('distingue saldo %d no alerta de saldo negativo (DEV-1-20)', (saldoInicial, esperado) => {
            const contexto = contextoPadrao();
            const alertas = montarAlertas(contexto, { ...calcularProjecoes(contexto), saldoInicial, diasAteNegativo: 0 });
            expect(alertas.find((a) => a.tipo === 'SALDO_NEGATIVO').texto).toMatch(esperado);
        });

        it('avisa despesas maiores que receitas e saldo negativo próximo', () => {
            const contexto = contextoPadrao({
                transacoesPeriodo: [tx('2026-12-05', 'RECEITA', 100, 'Extra'), tx('2026-12-06', 'DESPESA', 900, 'Aluguel', 'c-mor')],
                transacoesSaldo: [{ tipo: 'DESPESA', recurso: 'DINHEIRO', recursoDestino: null, valor: 50 }],
            });
            const tipos = montarAlertas(contexto, calcularProjecoes(contexto)).map((a) => a.tipo);

            expect(tipos).toEqual(expect.arrayContaining(['DESPESAS_MAIORES', 'SALDO_NEGATIVO']));
        });

        it('prevê quando o VA acaba no ritmo atual', () => {
            const contexto = contextoPadrao({
                transacoesPeriodo: [tx('2026-12-02', 'DESPESA', 300, 'Mercado', 'c-ali', 'VA')],
                transacoesSaldo: [
                    { tipo: 'RECEITA', recurso: 'VA', recursoDestino: null, valor: 900 },
                    { tipo: 'DESPESA', recurso: 'VA', recursoDestino: null, valor: 300 },
                ],
            });

            expect(diaQueRecursoAcaba(contexto, 'VA')).toBeNull();
            expect(diaQueRecursoAcaba(contexto, 'VR')).toBeNull();
            expect(montarAlertas(contexto, calcularProjecoes(contexto)).map((a) => a.tipo)).not.toContain('BENEFICIO_ACABANDO');

            const apertado = contextoPadrao({
                transacoesPeriodo: [tx('2026-12-02', 'DESPESA', 300, 'Mercado', 'c-ali', 'VA')],
                transacoesSaldo: [{ tipo: 'RECEITA', recurso: 'VA', recursoDestino: null, valor: 100 }],
            });
            expect(diaQueRecursoAcaba(apertado, 'VA')).toBe(20);
            expect(montarAlertas(apertado, calcularProjecoes(apertado)).map((a) => a.tipo)).toContain('BENEFICIO_ACABANDO');
        });

        it('mês fechado não prevê fim de benefício', () => {
            expect(diaQueRecursoAcaba(contextoPadrao({ mes: '2026-11' }), 'VA')).toBeNull();
        });
    });

    describe('textos por regras', () => {
        it('resume o mês e comenta cada categoria sem usar IA', () => {
            const contexto = contextoPadrao();
            const textos = textosPorRegras(contexto, analisar(contexto));

            expect(textos.resumoMensal).not.toMatch(/Você recebeu/);
            expect(textos.resumoMensal).toMatch(/despesas|maior peso|primeiro passo/i);
            expect(textos.comentarios.Alimentação).toMatch(/acima da sua média/);
            expect(textos.sugestoes.length).toBeGreaterThan(0);
        });

        it('sugere meta quando sobra dinheiro e não há metas, e fala dos gastos frequentes', () => {
            const frequentes = [...transacoesPadrao(), ...['01', '02', '03', '04'].map((d) => tx(`2026-12-${d}`, 'DESPESA', 15, 'Padaria Boa', 'c-ali'))];
            const contexto = contextoPadrao({ transacoesPeriodo: frequentes });
            const titulos = textosPorRegras(contexto, analisar(contexto)).sugestoes.map((s) => s.titulo);

            expect(titulos).toContain('Dê um destino para a sobra');
            expect(titulos.some((t) => t.startsWith('Gastos frequentes'))).toBe(true);
        });

        it('comentários de categoria cobrem os quatro casos', () => {
            expect(comentarioCategoriaPorRegras({ variacaoMedia: null })).toMatch(/novo/);
            expect(comentarioCategoriaPorRegras({ variacaoMedia: 40 })).toMatch(/40% acima/);
            expect(comentarioCategoriaPorRegras({ variacaoMedia: -30 })).toMatch(/30% abaixo/);
            expect(comentarioCategoriaPorRegras({ variacaoMedia: 3 })).toMatch(/Em linha/);
        });

        it('mês com despesas em queda e sem categoria maior ainda gera resumo', () => {
            const contexto = contextoPadrao({ mes: '2026-11' });
            const textos = textosPorRegras(contexto, analisar(contexto));

            expect(textos.resumoMensal).toMatch(/caíram|subiram|iguais|gastos|maior peso|primeiro passo/i);
        });
    });
});
