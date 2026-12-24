/**
 * Modelos de desafio mensal (PULSO-TASK-263). Regras puras: recebem dados já agregados e não tocam
 * no banco. Cada modelo diz se é elegível para o usuário (`sugerir`), como medir o mês (`medir`) e
 * em quais eventos o progresso muda (`eventos`).
 *
 * `fechamento: true` = desafio de "não passar do limite" ou de saldo do mês: só conclui quando o mês
 * fecha (senão o usuário "ganharia" no dia 1 com zero gasto). Os demais concluem assim que o alvo
 * é atingido.
 */

const DIFICULDADES = ['FACIL', 'MEDIO', 'DIFICIL'];
const XP_POR_DIFICULDADE = { FACIL: 100, MEDIO: 200, DIFICIL: 300 };
const DIFICULDADE_POR_ELO = {
    BRONZE: 'FACIL',
    PRATA: 'FACIL',
    OURO: 'MEDIO',
    PLATINA: 'MEDIO',
    DIAMANTE: 'DIFICIL',
    LENDARIO: 'DIFICIL',
};

const MODELO_INICIAL = 'DIAS_ATIVOS';
const FAIXA_EMPATE = 0.95;

const dificuldadeDoElo = (tier) => DIFICULDADE_POR_ELO[tier] ?? 'FACIL';
const nivel = (dificuldade) => Math.max(0, DIFICULDADES.indexOf(dificuldade));
const porNivel = (dificuldade, valores) => valores[nivel(dificuldade)];

const arred = (v) => Math.round(v * 100) / 100;
const limitar = (v, min, max) => Math.min(max, Math.max(min, v));
const soma = (lista, fn = (x) => x) => lista.reduce((s, x) => s + fn(x), 0);
const media = (lista, fn) => (lista.length ? soma(lista, fn) / lista.length : 0);
const moeda = (v) => `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const plural = (n, singular, pluralForma) => (n === 1 ? singular : pluralForma);

const mesesComDados = (analise) => analise.meses.filter((m) => m.despesas > 0 || m.receitas > 0);

/** Média mensal das despesas por categoria nos meses com dados (só categorias com 2+ meses de gasto). */
const categoriasVariaveis = (analise) => {
    const base = mesesComDados(analise);
    const porCategoria = new Map();
    for (const mes of base) {
        for (const c of mes.categorias) {
            const atual = porCategoria.get(c.id) ?? { id: c.id, nome: c.nome, total: 0, fixo: 0, meses: 0 };
            atual.total += c.valor;
            atual.fixo += c.fixo ?? 0;
            atual.meses += 1;
            porCategoria.set(c.id, atual);
        }
    }
    return [...porCategoria.values()]
        .map((c) => ({ ...c, media: c.total / base.length }))
        .filter((c) => c.meses >= 2 && c.media >= 50 && c.fixo / c.total < 0.7)
        .sort((a, b) => b.media - a.media);
};

const MODELOS = {
    REDUZIR_CATEGORIA: {
        fechamento: true,
        unidade: 'BRL',
        eventos: ['TRANSACAO'],
        sugerir: (analise, dificuldade) => {
            const [alvo] = categoriasVariaveis(analise);
            if (!alvo) return null;
            const pct = porNivel(dificuldade, [10, 15, 20]);
            const limite = arred(alvo.media * (1 - pct / 100));
            return {
                impacto: alvo.media - limite,
                alvo: limite,
                criterio: { categoriaId: alvo.id, categoria: alvo.nome, media: arred(alvo.media), pct },
                titulo: `Gaste ${pct}% menos em ${alvo.nome}`,
                descricao: `Sua média em ${alvo.nome} nos últimos meses é ${moeda(alvo.media)}. Termine o mês com no máximo ${moeda(limite)}.`,
            };
        },
        medir: ({ alvo }, { gasto }) => {
            const perdido = gasto > alvo;
            return { atual: arred(gasto), perdido, atingido: !perdido };
        },
    },

    ORCAMENTO_EM_DIA: {
        fechamento: true,
        unidade: 'ORCAMENTOS',
        eventos: ['TRANSACAO', 'ORCAMENTO'],
        sugerir: (analise) => {
            const { quantidade, totalLimites } = analise.orcamentos;
            if (!(quantidade > 0)) return null;
            return {
                impacto: totalLimites * 0.08,
                alvo: quantidade,
                criterio: {},
                titulo: 'Mês sem estourar orçamentos',
                descricao: `Termine o mês com ${quantidade === 1 ? 'o seu orçamento' : `os seus ${quantidade} orçamentos`} dentro do limite.`,
            };
        },
        medir: ({ alvo }, { orcamentos }) => {
            const dentro = orcamentos.filter((o) => o.gasto <= o.limite).length;
            // orçamentos criados/removidos no meio do mês mudam o total: vale o que existe agora
            const total = orcamentos.length;
            const perdido = total > 0 && dentro < total;
            return { atual: dentro, alvoReal: total > 0 ? total : alvo, perdido, atingido: total > 0 && dentro === total };
        },
    },

    DIAS_ATIVOS: {
        fechamento: false,
        unidade: 'DIAS',
        eventos: ['TRANSACAO', 'QUIZ'],
        sugerir: (analise, dificuldade, { forcar = false } = {}) => {
            const base = mesesComDados(analise);
            const mediaAtivos = media(base, (m) => m.diasAtivos / m.diasNoMes);
            if (!forcar && base.length && mediaAtivos >= 0.7) return null;
            const alvo = porNivel(dificuldade, [15, 20, 25]);
            return {
                impacto: base.length ? 20 : 0,
                alvo,
                criterio: {},
                titulo: `Fique ativo em ${alvo} dias`,
                descricao: `Registre uma transação ou conclua o quiz do dia em ${alvo} dias diferentes deste mês.`,
            };
        },
        medir: ({ alvo }, { dias }) => ({ atual: dias, atingido: dias >= alvo, perdido: false }),
    },

    GUARDAR_RECEITA: {
        fechamento: true,
        unidade: 'PERCENT',
        eventos: ['TRANSACAO'],
        sugerir: (analise, dificuldade) => {
            const base = mesesComDados(analise);
            const teveSaldoPositivo = base.some((m) => m.receitas > m.despesas);
            if (!analise.receitaRecorrente || !teveSaldoPositivo) return null;
            const pct = porNivel(dificuldade, [10, 15, 20]);
            return {
                impacto: media(base, (m) => m.receitas) * (pct / 100) * 0.8,
                alvo: pct,
                criterio: { pct },
                titulo: `Guarde ${pct}% da sua receita`,
                descricao: `Termine o mês com receitas menos despesas de pelo menos ${pct}% das receitas.`,
            };
        },
        medir: ({ alvo }, { receitas, despesas }) => {
            const taxa = receitas > 0 ? ((receitas - despesas) / receitas) * 100 : 0;
            return { atual: arred(Math.max(0, taxa)), atingido: receitas > 0 && taxa >= alvo, perdido: false };
        },
    },

    APORTAR_META: {
        fechamento: false,
        unidade: 'BRL',
        eventos: ['APORTE'],
        sugerir: (analise, dificuldade) => {
            if (!(analise.metas.quantidade > 0)) return null;
            const receitaMedia = media(mesesComDados(analise), (m) => m.receitas);
            let valor = receitaMedia > 0
                ? Math.max(50, Math.round((receitaMedia * porNivel(dificuldade, [0.03, 0.05, 0.08])) / 10) * 10)
                : porNivel(dificuldade, [100, 200, 300]);
            if (analise.metas.faltaTotal > 0) valor = Math.max(1, Math.min(valor, Math.ceil(analise.metas.faltaTotal)));
            return {
                impacto: valor,
                alvo: valor,
                criterio: {},
                titulo: `Aporte ${moeda(valor)} nas suas metas`,
                descricao: `Some ${moeda(valor)} em aportes nas suas metas ao longo deste mês.`,
            };
        },
        medir: ({ alvo }, { total }) => ({ atual: arred(total), atingido: total >= alvo, perdido: false }),
    },

    DIAS_SEM_GASTO: {
        fechamento: false,
        unidade: 'DIAS',
        eventos: ['TRANSACAO'],
        sugerir: (analise, dificuldade) => {
            const base = mesesComDados(analise);
            if (!base.length || media(base, (m) => m.diasComDespesa / m.diasNoMes) < 0.8) return null;
            const alvo = porNivel(dificuldade, [4, 6, 8]);
            return {
                impacto: alvo * media(base, (m) => m.despesas / m.diasNoMes) * 0.5,
                alvo,
                criterio: {},
                titulo: `Tenha ${alvo} dias sem gastos`,
                descricao: `Você costuma gastar quase todo dia. Fique ${alvo} dias deste mês sem registrar nenhuma despesa.`,
            };
        },
        // `dias` = dias encerrados do mês sem nenhuma despesa (o dia de hoje só conta quando acabar)
        medir: ({ alvo }, { dias }) => ({ atual: dias, atingido: dias >= alvo, perdido: false }),
    },

    QUIZ_DO_MES: {
        fechamento: false,
        unidade: 'QUIZZES',
        eventos: ['QUIZ'],
        sugerir: (analise, dificuldade) => {
            const base = mesesComDados(analise);
            const anterior = analise.meses.at(-1);
            if (!base.length || !anterior || anterior.quizzes >= 10) return null;
            const alvo = porNivel(dificuldade, [15, 20, 25]);
            return {
                impacto: 10,
                alvo,
                criterio: {},
                titulo: `Conclua ${alvo} quizzes`,
                descricao: `Faça o quiz do dia em ${alvo} dias deste mês e aprenda um pouco mais sobre finanças.`,
            };
        },
        medir: ({ alvo }, { quizzes }) => ({ atual: quizzes, atingido: quizzes >= alvo, perdido: false }),
    },

    QUITAR_PARCELA: {
        fechamento: false,
        unidade: 'PARCELAS',
        eventos: ['DIVIDA'],
        sugerir: (analise, dificuldade) => {
            if (!(analise.dividas.quantidade > 0)) return null;
            const alvo = porNivel(dificuldade, [1, 2, 3]);
            return {
                impacto: analise.dividas.saldoTotal * 0.15,
                alvo,
                criterio: {},
                titulo: `Pague ${alvo} ${plural(alvo, 'parcela', 'parcelas')} de dívida em dia`,
                descricao: `Registre ${alvo} ${plural(alvo, 'pagamento', 'pagamentos')} das suas dívidas neste mês, dentro do prazo combinado.`,
            };
        },
        medir: ({ alvo }, { pagos }) => ({ atual: pagos, atingido: pagos >= alvo, perdido: false }),
    },
};

const CODIGOS = Object.keys(MODELOS);

/** Escuta o evento? `DIARIO` (job e leitura da tela) reavalia todos. */
const escuta = (modelo, evento) => evento === 'DIARIO' || (MODELOS[modelo]?.eventos ?? []).includes(evento);

/**
 * Escolhe o modelo do mês: o de maior impacto entre os elegíveis, sem repetir o do mês anterior
 * (a não ser que seja o único). Impactos a até 5% do topo contam como empate e a `rng` desempata.
 * Sem histórico (usuário novo) a resposta é sempre `DIAS_ATIVOS` fácil.
 */
const escolherModelo = (analise, { dificuldade, anterior = null, rng }) => {
    if (!mesesComDados(analise).length) {
        return { modelo: MODELO_INICIAL, dificuldade: 'FACIL', ...MODELOS[MODELO_INICIAL].sugerir(analise, 'FACIL', { forcar: true }) };
    }

    let candidatos = CODIGOS.map((modelo) => ({ modelo, sugestao: MODELOS[modelo].sugerir(analise, dificuldade) }))
        .filter((c) => c.sugestao)
        .map((c) => ({ modelo: c.modelo, ...c.sugestao }));

    if (!candidatos.length) {
        candidatos = [{ modelo: MODELO_INICIAL, ...MODELOS[MODELO_INICIAL].sugerir(analise, dificuldade, { forcar: true }) }];
    }
    const semRepetir = candidatos.filter((c) => c.modelo !== anterior);
    if (semRepetir.length) candidatos = semRepetir;

    const topo = Math.max(...candidatos.map((c) => c.impacto));
    const empatados = candidatos.filter((c) => c.impacto >= topo * FAIXA_EMPATE);
    const escolhido = empatados[Math.floor(rng() * empatados.length)];
    return { ...escolhido, dificuldade };
};

/**
 * Mede o mês. `contexto`: `{ fechado, fracaoDoMes }`. Devolve `{ atual, alvo, progresso, atingido,
 * perdido, situacao }`; nos desafios de fechamento `atingido` quer dizer "cumprindo agora".
 */
const medir = (modelo, desafio, dados, { fechado = false, fracaoDoMes = 0 } = {}) => {
    const definicao = MODELOS[modelo];
    const medicao = definicao.medir({ alvo: Number(desafio.alvo), criterio: desafio.criterio }, dados);
    const alvo = medicao.alvoReal ?? Number(desafio.alvo);
    const concluiu = definicao.fechamento ? fechado && medicao.atingido : medicao.atingido;

    let progresso;
    if (concluiu) progresso = 100;
    else if (definicao.fechamento && medicao.perdido) progresso = 0;
    else if (definicao.fechamento && modelo !== 'GUARDAR_RECEITA') progresso = fechado ? 0 : arred(fracaoDoMes * 100);
    else progresso = alvo > 0 ? limitar(arred((medicao.atual / alvo) * 100), 0, 100) : 0;

    let situacao;
    if (concluiu) situacao = 'CONCLUIDO';
    else if (medicao.perdido) situacao = 'PERDIDO';
    else if (definicao.fechamento && medicao.atingido) situacao = 'CUMPRINDO';
    else situacao = 'NO_CAMINHO';

    // só chega a 100 quem concluiu; antes disso a barra para em 99,99
    return {
        atual: medicao.atual,
        alvo,
        progresso: concluiu ? 100 : Math.min(progresso, 99.99),
        atingido: concluiu,
        perdido: medicao.perdido,
        situacao,
    };
};

module.exports = {
    DIFICULDADES,
    XP_POR_DIFICULDADE,
    MODELOS,
    CODIGOS,
    MODELO_INICIAL,
    dificuldadeDoElo,
    escuta,
    escolherModelo,
    medir,
    moeda,
};
