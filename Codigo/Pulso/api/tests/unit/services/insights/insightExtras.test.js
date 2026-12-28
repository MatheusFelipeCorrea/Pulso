const {
    normalizarDescricao,
    detectarAssinaturas,
    detectarAnomalias,
    preverFechamento,
    calcularImpactoMetas,
    montarSugestoesAcionaveis,
} = require('../../../../src/services/insights/insightExtras');
const { HOJE, MES, tx, transacoesPadrao, contextoPadrao, META_VIAGEM } = require('../../../helpers/insightFixtures');

const assinaturasDoPadrao = () => detectarAssinaturas(transacoesPadrao(), { mes: MES, hoje: HOJE, mesAtual: true });

describe('insightExtras', () => {
    it('normaliza descrições sem acento, números e pontuação', () => {
        expect(normalizarDescricao('  Café   da Esquina 12/05 ')).toBe('cafe da esquina');
        expect(normalizarDescricao(null)).toBe('');
    });

    describe('detectarAssinaturas', () => {
        it('lista despesas repetidas por 3+ meses seguidos com valor estável', () => {
            const { itens, totalMensal } = assinaturasDoPadrao();
            const netflix = itens.find((i) => i.nome === 'Netflix');

            expect(netflix).toMatchObject({
                valorMedio: 39.9,
                meses: 6,
                diaCobranca: 12,
                jaCobradaNoMes: true,
                proximaPrevista: '2027-01-12',
                custoAnual: 478.8,
            });
            expect(itens.map((i) => i.nome)).toContain('Aluguel');
            expect(totalMensal).toBe(1539.9);
        });

        it('ignora compras frequentes (3+ lançamentos no mesmo mês) e valores instáveis', () => {
            const { itens } = assinaturasDoPadrao();
            expect(itens.map((i) => i.nome)).not.toContain('Mercado');

            const variavel = ['2026-09', '2026-10', '2026-11', '2026-12'].map((mes, i) =>
                tx(`${mes}-08`, 'DESPESA', 50 + i * 40, 'Energia')
            );
            expect(detectarAssinaturas(variavel, { mes: MES, hoje: HOJE, mesAtual: true }).itens).toEqual([]);
        });

        it('mês corrente ainda sem cobrança continua a sequência a partir do mês anterior', () => {
            const sem = transacoesPadrao().filter((t) => !(t.descricao === 'Netflix' && t.data.toISOString().startsWith(MES)));
            const netflix = detectarAssinaturas(sem, { mes: MES, hoje: HOJE, mesAtual: true }).itens.find((i) => i.nome === 'Netflix');

            expect(netflix).toMatchObject({ jaCobradaNoMes: false, proximaPrevista: '2027-01-12' });
        });

        it('prevê a cobrança ainda deste mês quando o dia não passou', () => {
            const lista = ['2026-09', '2026-10', '2026-11'].map((mes) => tx(`${mes}-28`, 'DESPESA', 20, 'Spotify'));
            const spotify = detectarAssinaturas(lista, { mes: MES, hoje: HOJE, mesAtual: true }).itens[0];

            expect(spotify.proximaPrevista).toBe('2026-12-28');
        });

        it('três cobranças no mês descartam a assinatura e duas somam o valor do mês (DEV-1-17)', () => {
            const base = ['2026-09', '2026-10', '2026-11'].map((m) => tx(`${m}-10`, 'DESPESA', 30, 'Streaming'));
            const opcoes = { mes: MES, hoje: HOJE, mesAtual: true };
            const tres = ['01', '02', '03'].map((d) => tx(`${MES}-${d}`, 'DESPESA', 30, 'Streaming'));
            expect(detectarAssinaturas([...base, ...tres], opcoes).itens).toHaveLength(0);
            expect(detectarAssinaturas([...base, ...tres.slice(0, 2)], opcoes).itens[0].valorNoMes).toBe(60);
        });

        it('mês fechado não tem próxima cobrança', () => {
            const { itens } = detectarAssinaturas(transacoesPadrao(), { mes: '2026-11', hoje: HOJE, mesAtual: false });
            expect(itens[0].proximaPrevista).toBeNull();
        });
    });

    describe('detectarAnomalias', () => {
        it('aponta categoria acima do padrão, gasto atípico e possível duplicidade', () => {
            const contexto = contextoPadrao();
            const tipos = detectarAnomalias(contexto, transacoesPadrao(), assinaturasDoPadrao()).map((a) => a.tipo);

            expect(tipos).toEqual(expect.arrayContaining(['CATEGORIA_ACIMA', 'GASTO_ATIPICO', 'POSSIVEL_DUPLICIDADE']));
        });

        it('usa sempre a linguagem de "possível" e respeita o limite de 5 itens', () => {
            const anomalias = detectarAnomalias(contextoPadrao(), transacoesPadrao(), assinaturasDoPadrao());

            expect(anomalias.length).toBeLessThanOrEqual(5);
            anomalias.forEach((a) => expect(a.texto).toMatch(/[Pp]ossível/));
        });

        it('não reporta nada num mês dentro do padrão', () => {
            const normal = transacoesPadrao().filter((t) => !t.data.toISOString().startsWith(MES) || t.descricao !== 'Jantar de aniversário');
            const semAlta = normal.filter((t) => t.descricao !== 'Padaria');
            const contexto = contextoPadrao({ transacoesPeriodo: semAlta });

            expect(detectarAnomalias(contexto, semAlta, assinaturasDoPadrao())).toEqual([]);
        });

        it('anomalia fora do top 8 mostra o nome da categoria (DEV-1-17)', () => {
            const categorias = Array.from({ length: 9 }, (_, i) => ({ id: `c${i}`, nome: `Categoria ${i}` }));
            const lista = [];
            for (const mes of ['2026-09', '2026-10', '2026-11']) lista.push(tx(`${mes}-10`, 'DESPESA', 20, 'Pet shop', 'c8'));
            for (let i = 0; i < 8; i += 1) lista.push(tx('2026-12-05', 'DESPESA', 1000, `Loja ${i}`, `c${i}`));
            lista.push(tx('2026-12-06', 'DESPESA', 200, 'Pet shop', 'c8'));
            const contexto = contextoPadrao({ transacoesPeriodo: lista, categorias });

            expect(contexto.categorias.some((c) => c.categoriaId === 'c8')).toBe(false);
            const anomalias = detectarAnomalias(contexto, lista, { itens: [] }, categorias);
            expect(anomalias.find((a) => a.tipo === 'CATEGORIA_ACIMA').categoria).toBe('Categoria 8');
        });

        it('duplicidade não vale para assinaturas nem valores muito baixos', () => {
            const lista = [
                ...transacoesPadrao().filter((t) => t.descricao !== 'Padaria'),
                tx('2026-12-03', 'DESPESA', 3, 'Balinha', 'c-ali'),
                tx('2026-12-04', 'DESPESA', 3, 'Balinha', 'c-ali'),
            ];
            const duplicidades = detectarAnomalias(contextoPadrao({ transacoesPeriodo: lista }), lista, assinaturasDoPadrao()).filter(
                (a) => a.tipo === 'POSSIVEL_DUPLICIDADE'
            );
            expect(duplicidades).toEqual([]);
        });
    });

    describe('preverFechamento', () => {
        it('projeta pelo ritmo variável e deixa as assinaturas já cobradas fora da conta', () => {
            const previsao = preverFechamento(contextoPadrao(), assinaturasDoPadrao());

            expect(previsao.diasRestantes).toBe(16);
            expect(previsao.despesasAteHoje).toBeCloseTo(2314.9, 2);
            expect(previsao.despesasPrevistas).toBeCloseTo(3141.57, 1);
            expect(previsao.receitasPrevistas).toBe(5000);
            expect(previsao.confianca).toBe('alta');
        });

        it('soma assinaturas que ainda vão cair no mês', () => {
            const lista = ['2026-09', '2026-10', '2026-11'].map((mes) => tx(`${mes}-28`, 'DESPESA', 20, 'Spotify'));
            const assinaturas = detectarAssinaturas(lista, { mes: MES, hoje: HOJE, mesAtual: true });
            const previsao = preverFechamento(contextoPadrao(), assinaturas);

            expect(previsao.assinaturasPendentes).toBe(20);
        });

        it('só existe para o mês em andamento e com dados', () => {
            const fechado = contextoPadrao({ mes: '2026-11' });
            expect(preverFechamento(fechado)).toBeNull();
            expect(preverFechamento(contextoPadrao({ transacoesPeriodo: [] }))).toBeNull();
        });

        it('confiança baixa no começo do mês', () => {
            const inicio = contextoPadrao({ hoje: '2026-12-03' });
            expect(preverFechamento(inicio).confianca).toBe('baixa');
            expect(preverFechamento(contextoPadrao({ hoje: '2026-12-09' })).confianca).toBe('media');
        });
    });

    describe('calcularImpactoMetas', () => {
        const aportes = [{ metaId: 'meta-1', valor: 300, data: new Date() }];

        it('compara o prazo no ritmo atual com o prazo usando a economia', () => {
            const contexto = contextoPadrao({ metas: [META_VIAGEM] });
            const impacto = calcularImpactoMetas(contexto, aportes, 375);

            expect(impacto.economiaMensal).toBe(375);
            expect(impacto.metas[0]).toMatchObject({
                nome: 'Viagem',
                restante: 4000,
                ritmoMensal: 100,
                ritmoFonte: 'aportes',
                mesesNoRitmo: 40,
                mesesComEconomia: 9,
                mesesAntecipados: 31,
            });
        });

        it('sem aportes usa o valor mensal sugerido', () => {
            const contexto = contextoPadrao({ metas: [META_VIAGEM] });
            const meta = calcularImpactoMetas(contexto, [], 100).metas[0];

            expect(meta.ritmoFonte).toBe('sugerido');
            expect(meta.mesesNoRitmo).toBe(11);
        });

        it('sem ritmo nenhum só informa o prazo com a economia', () => {
            const contexto = contextoPadrao({ metas: [{ ...META_VIAGEM, valorMensalSugerido: '0.00' }] });
            const meta = calcularImpactoMetas(contexto, [], 500).metas[0];

            expect(meta).toMatchObject({ ritmoFonte: null, mesesNoRitmo: null, mesesAntecipados: null, mesesComEconomia: 8 });
        });

        it('devolve null sem economia, sem metas ou com meta já concluída', () => {
            expect(calcularImpactoMetas(contextoPadrao({ metas: [META_VIAGEM] }), aportes, 0)).toBeNull();
            expect(calcularImpactoMetas(contextoPadrao(), aportes, 100)).toBeNull();
            const concluida = { ...META_VIAGEM, valorAtual: '5000.00' };
            expect(calcularImpactoMetas(contextoPadrao({ metas: [concluida] }), aportes, 100)).toBeNull();
        });

        it('limita a 3 metas, as de prazo mais curto', () => {
            const metas = ['2027-03', '2027-01', '2027-06', '2027-02'].map((p, i) => ({
                ...META_VIAGEM,
                id: `m${i}`,
                nome: `Meta ${p}`,
                prazo: `${p}-01T12:00:00.000Z`,
            }));
            const impacto = calcularImpactoMetas(contextoPadrao({ metas }), [], 100);

            expect(impacto.metas.map((m) => m.nome)).toEqual(['Meta 2027-01', 'Meta 2027-02', 'Meta 2027-03']);
        });
    });

    describe('montarSugestoesAcionaveis', () => {
        const opcoes = { sobraMedia: 2000, hojeIso: HOJE };

        it('sugere orçamento para categoria que subiu 15%+ e ainda não tem limite', () => {
            const contexto = contextoPadrao();
            const sugestoes = montarSugestoesAcionaveis(contexto, assinaturasDoPadrao(), opcoes);
            const orcamento = sugestoes.find((s) => s.chave === 'ORCAMENTO:c-ali');

            expect(orcamento.acao.params).toEqual({ categoriaId: 'c-ali', categoriaNome: 'Alimentação', limiteValor: 400 });
            expect(orcamento.economiaMensal).toBe(375);
        });

        it('não repete orçamento que já existe', () => {
            const contexto = contextoPadrao({
                orcamento: [{ categoriaId: 'c-ali', categoriaNome: 'Alimentação', limiteValor: 500, gastoValor: 775, percentualUsado: 155 }],
            });
            const chaves = montarSugestoesAcionaveis(contexto, assinaturasDoPadrao(), opcoes).map((s) => s.chave);

            expect(chaves).not.toContain('ORCAMENTO:c-ali');
        });

        it('sugere reserva de emergência só se há sobra e não existe meta de reserva', () => {
            const contexto = contextoPadrao();
            const meta = montarSugestoesAcionaveis(contexto, assinaturasDoPadrao(), opcoes).find((s) => s.chave === 'META:RESERVA');
            expect(meta.acao.params).toMatchObject({ nome: 'Reserva de Emergência', prazoMeses: 12 });
            expect(meta.acao.params.valorAlvo).toBeGreaterThan(0);

            const comReserva = contextoPadrao({ metas: [{ ...META_VIAGEM, nome: 'Reserva de emergência' }] });
            expect(montarSugestoesAcionaveis(comReserva, assinaturasDoPadrao(), opcoes).map((s) => s.chave)).not.toContain('META:RESERVA');
            expect(montarSugestoesAcionaveis(contexto, assinaturasDoPadrao(), { ...opcoes, sobraMedia: 0 }).map((s) => s.chave)).not.toContain('META:RESERVA');
        });

        it('cria lembrete para assinaturas baratas do mês corrente (não para aluguel)', () => {
            const sugestoes = montarSugestoesAcionaveis(contextoPadrao(), assinaturasDoPadrao(), opcoes);
            const lembretes = sugestoes.filter((s) => s.tipo === 'LEMBRETE');

            expect(lembretes.map((l) => l.chave)).toEqual(['LEMBRETE:netflix']);
            expect(lembretes[0].acao.params).toEqual({ titulo: 'Revisar assinatura Netflix', dataVencimento: '2027-01-12', valor: 39.9 });
        });

        it('mês fechado não gera lembretes', () => {
            const fechado = contextoPadrao({ mes: '2026-11' });
            const assinaturas = detectarAssinaturas(transacoesPadrao(), { mes: '2026-11', hoje: HOJE, mesAtual: false });

            expect(montarSugestoesAcionaveis(fechado, assinaturas, opcoes).filter((s) => s.tipo === 'LEMBRETE')).toEqual([]);
        });
    });
});
