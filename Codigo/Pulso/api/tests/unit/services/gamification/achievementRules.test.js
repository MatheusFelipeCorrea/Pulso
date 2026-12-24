const regras = require('../../../../src/services/gamification/achievementRules');

const tx = (mes, tipo, valor, extra = {}) => ({ mes, tipo, valor, recurso: 'DINHEIRO', categoriaId: 'cat-a', ...extra });

const dados = (entrada) => regras.agregarMeses({ mesAtual: '2026-12', ...entrada });

describe('achievementRules (PULSO-TASK-258)', () => {
    describe('auxiliares de mês e dia', () => {
        it('vira o ano nos dois sentidos', () => {
            expect(regras.mesSeguinte('2026-12')).toBe('2027-01');
            expect(regras.mesAnterior('2027-01')).toBe('2026-12');
            expect(regras.intervaloMeses('2026-11', '2027-02')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02']);
            expect(regras.intervaloMeses(null, '2026-12')).toEqual([]);
        });

        it('dias no mês, com fevereiro bissexto', () => {
            expect(regras.diasNoMes('2028-02')).toBe(29);
            expect(regras.diasNoMes('2026-02')).toBe(28);
            expect(regras.diasNoMes('2026-12')).toBe(31);
        });

        it('sequências de dias consecutivos atravessam a virada do mês', () => {
            expect(regras.sequenciasDeDias(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-05', '2026-12-05'])).toEqual([3, 1]);
            expect(regras.sequenciasDeDias([])).toEqual([]);
        });

        it('meses entre datas consideram o dia', () => {
            expect(regras.mesesEntre('2026-01-15', '2027-01-15')).toBe(12);
            expect(regras.mesesEntre('2026-01-15', '2027-01-14')).toBe(11);
        });
    });

    describe('MES_ALGUM', () => {
        it('POSITIVO só em mês fechado: o mês atual não conta', () => {
            const d = dados({ transacoes: [tx('2026-12', 'RECEITA', 1000), tx('2026-12', 'DESPESA', 100)] });
            expect(regras.avaliarMesesSeguidos(d, { regra: 'POSITIVO', min: 1 }).atingido).toBe(false);

            const fechado = dados({ transacoes: [tx('2026-11', 'RECEITA', 1000), tx('2026-11', 'DESPESA', 100)] });
            expect(regras.avaliarMesesSeguidos(fechado, { regra: 'POSITIVO', min: 1 })).toEqual({ atingido: true, atual: 1, alvo: 1 });
        });

        it('POSITIVO: empate não é positivo e transferência não entra na conta', () => {
            const d = dados({
                transacoes: [tx('2026-11', 'RECEITA', 500), tx('2026-11', 'DESPESA', 500), tx('2026-11', 'TRANSFERENCIA', 900)],
            });
            expect(regras.avaliarMesesSeguidos(d, { regra: 'POSITIVO', min: 1 }).atingido).toBe(false);
        });

        it('POUPANCA_TAXA: 10% exatos atinge; 9,9% não', () => {
            const dez = dados({ transacoes: [tx('2026-10', 'RECEITA', 1000), tx('2026-10', 'DESPESA', 900)] });
            expect(regras.avaliarMesAlgum(dez, { regra: 'POUPANCA_TAXA', taxa: 0.1 }).atingido).toBe(true);
            const quase = dados({ transacoes: [tx('2026-10', 'RECEITA', 1000), tx('2026-10', 'DESPESA', 901)] });
            expect(regras.avaliarMesAlgum(quase, { regra: 'POUPANCA_TAXA', taxa: 0.1 }).atingido).toBe(false);
        });

        it('SOBROU: gasto até 80% do orçamento total; sem gasto não vale', () => {
            const orcamentos = [{ mes: '2026-11', categoriaId: 'cat-a', limite: 1000 }];
            const ok = dados({ transacoes: [tx('2026-11', 'DESPESA', 800)], orcamentos });
            expect(regras.avaliarMesAlgum(ok, { regra: 'SOBROU', limite: 0.8 }).atingido).toBe(true);
            const passou = dados({ transacoes: [tx('2026-11', 'DESPESA', 801)], orcamentos });
            expect(regras.avaliarMesAlgum(passou, { regra: 'SOBROU', limite: 0.8 }).atingido).toBe(false);
            const zerado = dados({ orcamentos });
            expect(regras.avaliarMesAlgum(zerado, { regra: 'SOBROU', limite: 0.8 }).atingido).toBe(false);
        });

        it('MAIS_LEVE: gastar menos que o mês anterior', () => {
            const d = dados({ transacoes: [tx('2026-10', 'DESPESA', 500), tx('2026-11', 'DESPESA', 499)] });
            expect(regras.avaliarMesAlgum(d, { regra: 'MAIS_LEVE' }).atingido).toBe(true);
            const igual = dados({ transacoes: [tx('2026-10', 'DESPESA', 500), tx('2026-11', 'DESPESA', 500)] });
            expect(regras.avaliarMesAlgum(igual, { regra: 'MAIS_LEVE' }).atingido).toBe(false);
        });

        it('SEM_FUROS: todos os dias de um mês fechado', () => {
            const novembro = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
            expect(regras.avaliarMesAlgum(dados({ diasAtivos: novembro }), { regra: 'SEM_FUROS' }).atingido).toBe(true);
            expect(regras.avaliarMesAlgum(dados({ diasAtivos: novembro.slice(1) }), { regra: 'SEM_FUROS' }).atingido).toBe(false);
        });

        it('FREIO_DE_MAO: alerta de 80% e mês fechado abaixo do limite na categoria', () => {
            const base = {
                orcamentos: [{ mes: '2026-11', categoriaId: 'cat-a', limite: 500 }],
                alertas: [{ mes: '2026-11', categoriaId: 'cat-a' }],
            };
            expect(regras.avaliarMesAlgum(dados({ ...base, transacoes: [tx('2026-11', 'DESPESA', 450)] }), { regra: 'FREIO_DE_MAO' }).atingido).toBe(true);
            expect(regras.avaliarMesAlgum(dados({ ...base, transacoes: [tx('2026-11', 'DESPESA', 500)] }), { regra: 'FREIO_DE_MAO' }).atingido).toBe(false);
            expect(regras.avaliarMesAlgum(dados({ orcamentos: base.orcamentos, transacoes: [tx('2026-11', 'DESPESA', 450)] }), { regra: 'FREIO_DE_MAO' }).atingido).toBe(false);
        });

        it('CORTE_CERTEIRO: 20% menos numa categoria com base mínima de R$ 100', () => {
            const params = { regra: 'CORTE_CERTEIRO', reducao: 0.2, base: 100 };
            const ok = dados({ transacoes: [tx('2026-10', 'DESPESA', 200), tx('2026-11', 'DESPESA', 160)] });
            expect(regras.avaliarMesAlgum(ok, params).atingido).toBe(true);
            const pouco = dados({ transacoes: [tx('2026-10', 'DESPESA', 200), tx('2026-11', 'DESPESA', 161)] });
            expect(regras.avaliarMesAlgum(pouco, params).atingido).toBe(false);
            const baseBaixa = dados({ transacoes: [tx('2026-10', 'DESPESA', 99), tx('2026-11', 'DESPESA', 10)] });
            expect(regras.avaliarMesAlgum(baseBaixa, params).atingido).toBe(false);
        });

        it('CARTEIRA_COMPLETA vale também no mês atual', () => {
            const recursos = ['DINHEIRO', 'VA', 'VR', 'VT'].map((recurso) => tx('2026-12', 'DESPESA', 10, { recurso }));
            expect(regras.avaliarMesAlgum(dados({ transacoes: recursos }), { regra: 'CARTEIRA_COMPLETA' }).atingido).toBe(true);
            expect(regras.avaliarMesAlgum(dados({ transacoes: recursos.slice(1) }), { regra: 'CARTEIRA_COMPLETA' }).atingido).toBe(false);
        });
    });

    describe('MESES_SEGUIDOS', () => {
        it('ORCAMENTO_OK: 3 meses seguidos dentro; um estouro no meio quebra a sequência', () => {
            const orcamentos = ['2026-08', '2026-09', '2026-10', '2026-11'].map((mes) => ({ mes, categoriaId: 'cat-a', limite: 100 }));
            const dentro = dados({ orcamentos, transacoes: [tx('2026-09', 'DESPESA', 100)] });
            expect(regras.avaliarMesesSeguidos(dentro, { regra: 'ORCAMENTO_OK', min: 3 })).toEqual({ atingido: true, atual: 3, alvo: 3 });

            const estouro = dados({ orcamentos, transacoes: [tx('2026-09', 'DESPESA', 100.01)] });
            expect(regras.avaliarMesesSeguidos(estouro, { regra: 'ORCAMENTO_OK', min: 3 })).toEqual({ atingido: false, atual: 2, alvo: 3 });
        });

        it('APORTE: mês sem aporte no meio quebra', () => {
            const d = dados({ aportes: ['2026-06', '2026-07', '2026-09', '2026-10', '2026-11'] });
            expect(regras.avaliarMesesSeguidos(d, { regra: 'APORTE', min: 6 })).toEqual({ atingido: false, atual: 3, alvo: 6 });
        });
    });

    describe('critérios especiais', () => {
        it('RECOMECO: precisa perder um streak ≥ 7 e voltar a 7', () => {
            const sete = (inicio) => Array.from({ length: 7 }, (_, i) => `2026-11-${String(inicio + i).padStart(2, '0')}`);
            expect(regras.avaliarRecomeco([...sete(1), ...sete(10)], { min: 7 }).atingido).toBe(true);
            expect(regras.avaliarRecomeco(sete(1), { min: 7 })).toEqual({ atingido: false, atual: 0, alvo: 7 });
            expect(regras.avaliarRecomeco([...sete(1), '2026-11-10', '2026-11-11'], { min: 7 })).toEqual({ atingido: false, atual: 2, alvo: 7 });
        });

        it('RESERVA: saldo na poupança vs. despesa média dos 3 meses fechados', () => {
            const d = dados({
                transacoes: [tx('2026-09', 'DESPESA', 900), tx('2026-10', 'DESPESA', 1200), tx('2026-11', 'DESPESA', 900)],
            });
            expect(regras.avaliarReserva(d, 1000, { meses: 1 })).toEqual({ atingido: true, atual: 1000, alvo: 1000 });
            expect(regras.avaliarReserva(d, 999.99, { meses: 1 }).atingido).toBe(false);
            expect(regras.avaliarReserva(d, 1000, { meses: 6 })).toEqual({ atingido: false, atual: 1000, alvo: 6000 });
            expect(regras.avaliarReserva(dados({}), 5000, { meses: 1 })).toEqual({ atingido: false, atual: 0, alvo: 0 });
        });

        it('LIVRE: 6 meses desde a última quitação e nenhuma em aberto', () => {
            const quitada = { quitada: true, dataQuitacao: '2026-06-24' };
            expect(regras.avaliarLivre([quitada], '2026-12-24', { meses: 6 }).atingido).toBe(true);
            expect(regras.avaliarLivre([quitada], '2026-12-23', { meses: 6 }).atingido).toBe(false);
            expect(regras.avaliarLivre([quitada, { quitada: false, dataQuitacao: null }], '2027-12-24', { meses: 6 }).atingido).toBe(false);
            expect(regras.avaliarLivre([], '2026-12-24', { meses: 6 }).atingido).toBe(false);
        });

        it('ZEROU_DIVIDAS: todas quitadas, tendo tido ao menos uma', () => {
            expect(regras.avaliarZerouDividas([{ quitada: true }, { quitada: true }])).toEqual({ atingido: true, atual: 2, alvo: 2 });
            expect(regras.avaliarZerouDividas([{ quitada: true }, { quitada: false }])).toEqual({ atingido: false, atual: 1, alvo: 2 });
            expect(regras.avaliarZerouDividas([]).atingido).toBe(false);
        });

        it('MARATONA: 7 dias seguidos de quiz', () => {
            const dias = Array.from({ length: 7 }, (_, i) => `2026-12-${String(10 + i).padStart(2, '0')}`);
            expect(regras.avaliarMaratona(dias, { dias: 7 }).atingido).toBe(true);
            expect(regras.avaliarMaratona(dias.slice(0, 6), { dias: 7 })).toEqual({ atingido: false, atual: 6, alvo: 7 });
            expect(regras.avaliarMaratona([], { dias: 7 })).toEqual({ atingido: false, atual: 0, alvo: 7 });
        });

        it('resultado limita o progresso ao alvo', () => {
            expect(regras.resultado(150, 100)).toEqual({ atingido: true, atual: 100, alvo: 100 });
            expect(regras.resultado(0, 0)).toEqual({ atingido: false, atual: 0, alvo: 0 });
        });
    });
});
