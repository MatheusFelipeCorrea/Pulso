const {
    MODELOS,
    CODIGOS,
    XP_POR_DIFICULDADE,
    dificuldadeDoElo,
    escuta,
    escolherModelo,
    medir,
} = require('../../../../src/services/gamification/challengeModels');
const { criarRng } = require('../../../../src/services/gamification/rng');

const mes = (sobrescrever = {}) => ({
    mes: '2026-11',
    diasNoMes: 30,
    receitas: 5000,
    despesas: 4000,
    diasComDespesa: 12,
    diasAtivos: 25,
    quizzes: 20,
    categorias: [],
    ...sobrescrever,
});

const analise = (sobrescrever = {}) => ({
    mesAtual: '2026-12',
    meses: [mes({ mes: '2026-09' }), mes({ mes: '2026-10' }), mes({ mes: '2026-11' })],
    receitaRecorrente: false,
    orcamentos: { quantidade: 0, totalLimites: 0 },
    metas: { quantidade: 0, faltaTotal: 0 },
    dividas: { quantidade: 0, saldoTotal: 0 },
    ...sobrescrever,
});

const comCategoria = (valorPorMes, fixo = 0) =>
    ['2026-09', '2026-10', '2026-11'].map((m) =>
        mes({ mes: m, categorias: [{ id: 'c-delivery', nome: 'Delivery', valor: valorPorMes, fixo }] })
    );

describe('challengeModels (PULSO-TASK-263)', () => {
    describe('dificuldade e recompensa', () => {
        it.each([
            ['BRONZE', 'FACIL'],
            ['PRATA', 'FACIL'],
            ['OURO', 'MEDIO'],
            ['PLATINA', 'MEDIO'],
            ['DIAMANTE', 'DIFICIL'],
            ['LENDARIO', 'DIFICIL'],
        ])('elo %s dá desafio %s', (tier, dificuldade) => {
            expect(dificuldadeDoElo(tier)).toBe(dificuldade);
        });

        it('paga 100, 200 ou 300 XP', () => {
            expect(XP_POR_DIFICULDADE).toEqual({ FACIL: 100, MEDIO: 200, DIFICIL: 300 });
        });

        it('são exatamente 8 modelos', () => {
            expect(CODIGOS).toEqual([
                'REDUZIR_CATEGORIA',
                'ORCAMENTO_EM_DIA',
                'DIAS_ATIVOS',
                'GUARDAR_RECEITA',
                'APORTAR_META',
                'DIAS_SEM_GASTO',
                'QUIZ_DO_MES',
                'QUITAR_PARCELA',
            ]);
        });
    });

    describe('elegibilidade e alvo de cada modelo', () => {
        it('REDUZIR_CATEGORIA: a categoria variável de maior média, com meta que cresce no elo', () => {
            const a = analise({ meses: comCategoria(400) });
            const facil = MODELOS.REDUZIR_CATEGORIA.sugerir(a, 'FACIL');
            const dificil = MODELOS.REDUZIR_CATEGORIA.sugerir(a, 'DIFICIL');
            expect(facil).toMatchObject({ alvo: 360, criterio: { categoriaId: 'c-delivery', pct: 10 } });
            expect(facil.titulo).toBe('Gaste 10% menos em Delivery');
            expect(dificil.alvo).toBe(320);
        });

        it('REDUZIR_CATEGORIA ignora categoria fixa (recorrente) e média baixa', () => {
            expect(MODELOS.REDUZIR_CATEGORIA.sugerir(analise({ meses: comCategoria(400, 400) }), 'FACIL')).toBeNull();
            expect(MODELOS.REDUZIR_CATEGORIA.sugerir(analise({ meses: comCategoria(30) }), 'FACIL')).toBeNull();
        });

        it('ORCAMENTO_EM_DIA exige orçamentos ativos', () => {
            expect(MODELOS.ORCAMENTO_EM_DIA.sugerir(analise(), 'FACIL')).toBeNull();
            const sugestao = MODELOS.ORCAMENTO_EM_DIA.sugerir(
                analise({ orcamentos: { quantidade: 3, totalLimites: 2000 } }),
                'MEDIO'
            );
            expect(sugestao).toMatchObject({ alvo: 3 });
            expect(sugestao.descricao).toContain('3 orçamentos');
        });

        it('DIAS_ATIVOS: 15/20/25 e só quando o usuário aparece pouco', () => {
            const pouco = analise({ meses: [mes({ diasAtivos: 8 }), mes({ diasAtivos: 10 }), mes({ diasAtivos: 12 })] });
            expect(MODELOS.DIAS_ATIVOS.sugerir(pouco, 'FACIL').alvo).toBe(15);
            expect(MODELOS.DIAS_ATIVOS.sugerir(pouco, 'MEDIO').alvo).toBe(20);
            expect(MODELOS.DIAS_ATIVOS.sugerir(pouco, 'DIFICIL').alvo).toBe(25);
            expect(MODELOS.DIAS_ATIVOS.sugerir(analise(), 'FACIL')).toBeNull();
        });

        it('GUARDAR_RECEITA: receita recorrente e algum mês positivo', () => {
            expect(MODELOS.GUARDAR_RECEITA.sugerir(analise(), 'FACIL')).toBeNull();
            const negativo = analise({
                receitaRecorrente: true,
                meses: [mes({ receitas: 1000, despesas: 2000 })],
            });
            expect(MODELOS.GUARDAR_RECEITA.sugerir(negativo, 'FACIL')).toBeNull();
            const sugestao = MODELOS.GUARDAR_RECEITA.sugerir(analise({ receitaRecorrente: true }), 'DIFICIL');
            expect(sugestao).toMatchObject({ alvo: 20, titulo: 'Guarde 20% da sua receita' });
        });

        it('APORTAR_META: valor pela renda, limitado ao que falta nas metas', () => {
            expect(MODELOS.APORTAR_META.sugerir(analise(), 'FACIL')).toBeNull();
            const a = analise({ metas: { quantidade: 1, faltaTotal: 10000 } });
            expect(MODELOS.APORTAR_META.sugerir(a, 'FACIL').alvo).toBe(150);
            expect(MODELOS.APORTAR_META.sugerir(a, 'DIFICIL').alvo).toBe(400);
            const quaseLa = analise({ metas: { quantidade: 1, faltaTotal: 60.4 } });
            expect(MODELOS.APORTAR_META.sugerir(quaseLa, 'FACIL').alvo).toBe(61);
        });

        it('APORTAR_META sem renda usa 100/200/300', () => {
            const a = analise({ meses: [mes({ receitas: 0, despesas: 300 })], metas: { quantidade: 1, faltaTotal: 5000 } });
            expect([MODELOS.APORTAR_META.sugerir(a, 'FACIL').alvo, MODELOS.APORTAR_META.sugerir(a, 'DIFICIL').alvo]).toEqual([
                100, 300,
            ]);
        });

        it('DIAS_SEM_GASTO: só para quem gasta quase todo dia', () => {
            expect(MODELOS.DIAS_SEM_GASTO.sugerir(analise(), 'FACIL')).toBeNull();
            const todoDia = analise({ meses: [mes({ diasComDespesa: 27 }), mes({ diasComDespesa: 28 })] });
            expect([4, 6, 8]).toEqual(['FACIL', 'MEDIO', 'DIFICIL'].map((d) => MODELOS.DIAS_SEM_GASTO.sugerir(todoDia, d).alvo));
        });

        it('QUIZ_DO_MES: só com poucos quizzes no mês anterior', () => {
            expect(MODELOS.QUIZ_DO_MES.sugerir(analise(), 'FACIL')).toBeNull();
            const pouco = analise({ meses: [mes({ quizzes: 2 })] });
            expect(MODELOS.QUIZ_DO_MES.sugerir(pouco, 'MEDIO').alvo).toBe(20);
        });

        it('QUITAR_PARCELA: precisa de dívida "eu devo" em aberto', () => {
            expect(MODELOS.QUITAR_PARCELA.sugerir(analise(), 'FACIL')).toBeNull();
            const a = analise({ dividas: { quantidade: 1, saldoTotal: 1000 } });
            expect(MODELOS.QUITAR_PARCELA.sugerir(a, 'FACIL').titulo).toBe('Pague 1 parcela de dívida em dia');
            expect(MODELOS.QUITAR_PARCELA.sugerir(a, 'DIFICIL').titulo).toBe('Pague 3 parcelas de dívida em dia');
        });
    });

    describe('escolherModelo', () => {
        const rng = () => criarRng('u1:2026-12');

        it('usuário sem histórico recebe DIAS_ATIVOS fácil, mesmo em elo alto', () => {
            const vazia = analise({ meses: [mes({ receitas: 0, despesas: 0 })] });
            expect(escolherModelo(vazia, { dificuldade: 'DIFICIL', rng: rng() })).toMatchObject({
                modelo: 'DIAS_ATIVOS',
                dificuldade: 'FACIL',
                alvo: 15,
            });
        });

        it('escolhe o de maior impacto', () => {
            const a = analise({
                meses: comCategoria(400),
                receitaRecorrente: true,
                metas: { quantidade: 1, faltaTotal: 100000 },
            });
            const escolha = escolherModelo(a, { dificuldade: 'FACIL', rng: rng() });
            // GUARDAR_RECEITA: 5000 * 10% * 0,8 = 400; REDUZIR_CATEGORIA: 40; APORTAR_META: 150
            expect(escolha.modelo).toBe('GUARDAR_RECEITA');
        });

        it('não repete o modelo do mês anterior', () => {
            const a = analise({
                meses: comCategoria(400),
                receitaRecorrente: true,
                metas: { quantidade: 1, faltaTotal: 100000 },
            });
            const escolha = escolherModelo(a, { dificuldade: 'FACIL', anterior: 'GUARDAR_RECEITA', rng: rng() });
            expect(escolha.modelo).toBe('APORTAR_META');
        });

        it('repete o anterior se ele for o único elegível', () => {
            const a = analise({ meses: comCategoria(400) });
            const escolha = escolherModelo(a, { dificuldade: 'FACIL', anterior: 'REDUZIR_CATEGORIA', rng: rng() });
            expect(escolha.modelo).toBe('REDUZIR_CATEGORIA');
        });

        it('sem nenhum elegível cai em DIAS_ATIVOS na dificuldade do elo', () => {
            const escolha = escolherModelo(analise(), { dificuldade: 'MEDIO', rng: rng() });
            expect(escolha).toMatchObject({ modelo: 'DIAS_ATIVOS', dificuldade: 'MEDIO', alvo: 20 });
        });

        it('empate de impacto é decidido pela semente (mesmo usuário e mês, mesma escolha)', () => {
            const a = analise({
                meses: [mes({ receitas: 0, despesas: 500, diasComDespesa: 29, diasAtivos: 2, quizzes: 1 })],
                dividas: { quantidade: 1, saldoTotal: 100 },
            });
            const primeira = escolherModelo(a, { dificuldade: 'FACIL', rng: criarRng('u1:2026-12') });
            const segunda = escolherModelo(a, { dificuldade: 'FACIL', rng: criarRng('u1:2026-12') });
            expect(primeira.modelo).toBe(segunda.modelo);
            const todos = new Set(
                ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(
                    (u) => escolherModelo(a, { dificuldade: 'FACIL', rng: criarRng(`${u}:2026-12`) }).modelo
                )
            );
            expect(todos.size).toBeGreaterThan(0);
        });
    });

    describe('eventos', () => {
        it('cada modelo reage aos eventos certos e o job reavalia todos', () => {
            expect(escuta('APORTAR_META', 'APORTE')).toBe(true);
            expect(escuta('APORTAR_META', 'TRANSACAO')).toBe(false);
            expect(escuta('QUIZ_DO_MES', 'QUIZ')).toBe(true);
            expect(escuta('QUITAR_PARCELA', 'DIVIDA')).toBe(true);
            expect(escuta('REDUZIR_CATEGORIA', 'TRANSACAO')).toBe(true);
            expect(escuta('ORCAMENTO_EM_DIA', 'ORCAMENTO')).toBe(true);
            for (const codigo of CODIGOS) expect(escuta(codigo, 'DIARIO')).toBe(true);
            expect(escuta('INEXISTENTE', 'TRANSACAO')).toBe(false);
        });
    });

    describe('medir', () => {
        const desafio = (alvo, criterio = {}) => ({ alvo, criterio });

        it('REDUZIR_CATEGORIA: só conclui com o mês fechado; estourar o limite perde', () => {
            const aberto = medir('REDUZIR_CATEGORIA', desafio(360), { gasto: 100 }, { fracaoDoMes: 0.5 });
            expect(aberto).toMatchObject({ atual: 100, atingido: false, perdido: false, situacao: 'CUMPRINDO', progresso: 50 });

            const fechado = medir('REDUZIR_CATEGORIA', desafio(360), { gasto: 359.99 }, { fechado: true, fracaoDoMes: 1 });
            expect(fechado).toMatchObject({ atingido: true, progresso: 100, situacao: 'CONCLUIDO' });

            const estourou = medir('REDUZIR_CATEGORIA', desafio(360), { gasto: 360.01 }, { fracaoDoMes: 0.3 });
            expect(estourou).toMatchObject({ perdido: true, atingido: false, progresso: 0, situacao: 'PERDIDO' });
        });

        it('ORCAMENTO_EM_DIA conta as categorias dentro do limite', () => {
            const dados = { orcamentos: [{ limite: 100, gasto: 50 }, { limite: 100, gasto: 120 }] };
            expect(medir('ORCAMENTO_EM_DIA', desafio(2), dados, { fracaoDoMes: 0.5 })).toMatchObject({
                atual: 1,
                alvo: 2,
                perdido: true,
                atingido: false,
            });
            const ok = { orcamentos: [{ limite: 100, gasto: 50 }] };
            expect(medir('ORCAMENTO_EM_DIA', desafio(2), ok, { fechado: true, fracaoDoMes: 1 })).toMatchObject({
                alvo: 1,
                atingido: true,
            });
        });

        it('ORCAMENTO_EM_DIA sem orçamento nenhum não conclui', () => {
            expect(medir('ORCAMENTO_EM_DIA', desafio(2), { orcamentos: [] }, { fechado: true })).toMatchObject({
                atingido: false,
                perdido: false,
            });
        });

        it('DIAS_ATIVOS, QUIZ_DO_MES e QUITAR_PARCELA concluem ao bater o alvo', () => {
            expect(medir('DIAS_ATIVOS', desafio(15), { dias: 14 })).toMatchObject({ atingido: false, progresso: 93.33 });
            expect(medir('DIAS_ATIVOS', desafio(15), { dias: 15 })).toMatchObject({ atingido: true, progresso: 100 });
            expect(medir('QUIZ_DO_MES', desafio(20), { quizzes: 21 })).toMatchObject({ atingido: true });
            expect(medir('QUITAR_PARCELA', desafio(2), { pagos: 1 })).toMatchObject({ atingido: false, progresso: 50 });
        });

        it('GUARDAR_RECEITA mede a taxa de poupança e só conclui no fechamento', () => {
            const dados = { receitas: 5000, despesas: 4000 };
            const aberto = medir('GUARDAR_RECEITA', desafio(15), dados, { fracaoDoMes: 0.4 });
            expect(aberto).toMatchObject({ atual: 20, atingido: false, situacao: 'CUMPRINDO', progresso: 99.99 });
            expect(medir('GUARDAR_RECEITA', desafio(15), dados, { fechado: true })).toMatchObject({ atingido: true });
            expect(medir('GUARDAR_RECEITA', desafio(15), { receitas: 0, despesas: 100 }, { fechado: true })).toMatchObject({
                atual: 0,
                atingido: false,
            });
        });

        it('APORTAR_META soma os aportes do mês', () => {
            expect(medir('APORTAR_META', desafio(150), { total: 149.99 })).toMatchObject({ atingido: false });
            expect(medir('APORTAR_META', desafio(150), { total: 150 })).toMatchObject({ atingido: true });
        });

        it('DIAS_SEM_GASTO usa os dias encerrados sem despesa', () => {
            expect(medir('DIAS_SEM_GASTO', desafio(4), { dias: 3 })).toMatchObject({ atingido: false, progresso: 75 });
            expect(medir('DIAS_SEM_GASTO', desafio(4), { dias: 4 })).toMatchObject({ atingido: true });
        });

        it('fechado e não cumprido: progresso fica abaixo de 100', () => {
            const r = medir('DIAS_ATIVOS', desafio(15), { dias: 3 }, { fechado: true });
            expect(r).toMatchObject({ atingido: false, progresso: 20 });
        });
    });
});
