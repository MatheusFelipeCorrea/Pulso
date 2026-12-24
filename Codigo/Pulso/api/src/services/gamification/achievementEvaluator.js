const prisma = require('../../config/database');
const { formatDateOnly } = require('../../utils/dateTimezone');
const { calcularSaldosPorRecurso } = require('../../utils/resourceBalanceUtils');
const { AJUSTE_SALDO_IMPORTACAO_DESCRICAO } = require('../../utils/importBeneficioUtils');
const { ELOS } = require('./eloService');
const { hojeSp, dateParaDia } = require('./diaSaoPaulo');
const regras = require('./achievementRules');

/**
 * Avaliador das 76 conquistas (PULSO-TASK-258). Cada `criterio.tipo` diz em quais eventos é
 * reavaliado e como medir `{ atingido, atual, alvo }`. Os dados vêm de um contexto por usuário
 * que carrega cada fonte uma vez só, e só se algum critério pedir.
 */

const semAjusteImportacao = {
    OR: [{ descricao: null }, { descricao: { not: AJUSTE_SALDO_IMPORTACAO_DESCRICAO } }],
};

const contarMetasLongas = async (usuarioId) => {
    const metas = await prisma.meta.findMany({ where: { usuarioId }, select: { criadoEm: true, prazo: true } });
    return metas.filter((m) => regras.mesesEntre(formatDateOnly(m.criadoEm), formatDateOnly(m.prazo)) >= 12).length;
};

const contarMetasAdiantadas = async (usuarioId) => {
    const metas = await prisma.meta.findMany({
        where: { usuarioId, status: 'CONCLUIDA', concluidaEm: { not: null } },
        select: { concluidaEm: true, prazo: true },
    });
    return metas.filter((m) => formatDateOnly(m.concluidaEm) < formatDateOnly(m.prazo)).length;
};

const contarDividasPontuais = async (usuarioId) => {
    const dividas = await prisma.divida.findMany({
        where: { usuarioId, direcao: 'EU_DEVO', quitada: true, prazoDevolucao: { not: null }, dataQuitacao: { not: null } },
        select: { prazoDevolucao: true, dataQuitacao: true },
    });
    return dividas.filter((d) => formatDateOnly(d.dataQuitacao) <= formatDateOnly(d.prazoDevolucao)).length;
};

const contarGrupos = async (usuarioId) => {
    const [membro, criados] = await Promise.all([
        prisma.membroGrupo.count({ where: { usuarioId } }),
        prisma.grupo.count({ where: { criadorId: usuarioId } }),
    ]);
    return Math.max(membro, criados);
};

/** Fontes das conquistas de contagem: em quais eventos mudam e como contar. */
const FONTES = {
    TRANSACOES: {
        eventos: ['TRANSACAO', 'IMPORTACAO'],
        contar: (u) => prisma.transacao.count({ where: { AND: [{ usuarioId: u }, semAjusteImportacao] } }),
    },
    RECEITAS: {
        eventos: ['TRANSACAO', 'IMPORTACAO'],
        contar: (u) => prisma.transacao.count({ where: { AND: [{ usuarioId: u, tipo: 'RECEITA' }, semAjusteImportacao] } }),
    },
    TRANSACOES_COM_TAG: {
        eventos: ['TRANSACAO'],
        contar: (u) => prisma.transacao.count({ where: { usuarioId: u, tags: { some: {} } } }),
    },
    RECORRENTES: {
        eventos: ['TRANSACAO'],
        contar: (u) => prisma.transacao.count({ where: { usuarioId: u, recorrente: true, paiId: null } }),
    },
    DIAS_ATIVOS: { eventos: ['TRANSACAO', 'QUIZ'], contar: (u) => prisma.diaAtivo.count({ where: { usuarioId: u } }) },
    CATEGORIAS_PROPRIAS: {
        eventos: ['CATEGORIA'],
        contar: (u) => prisma.categoria.count({ where: { usuarioId: u, padrao: false } }),
    },
    ORCAMENTOS: { eventos: ['ORCAMENTO'], contar: (u) => prisma.orcamento.count({ where: { usuarioId: u } }) },
    COMPRAS_FEITAS: {
        eventos: ['COMPRA'],
        contar: (u) => prisma.itemPlanejamentoCompra.count({ where: { usuarioId: u, status: 'COMPRADO' } }),
    },
    METAS: { eventos: ['META'], contar: (u) => prisma.meta.count({ where: { usuarioId: u } }) },
    METAS_CONCLUIDAS: {
        eventos: ['META', 'APORTE'],
        contar: (u) => prisma.meta.count({ where: { usuarioId: u, status: 'CONCLUIDA' } }),
    },
    METAS_ADIANTADAS: { eventos: ['META', 'APORTE'], contar: contarMetasAdiantadas },
    METAS_LONGAS: { eventos: ['META'], contar: contarMetasLongas },
    METAS_GRANDES_CONCLUIDAS: {
        eventos: ['META', 'APORTE'],
        contar: (u) => prisma.meta.count({ where: { usuarioId: u, status: 'CONCLUIDA', valorAlvo: { gte: 10000 } } }),
    },
    APORTES: { eventos: ['APORTE'], contar: (u) => prisma.aporteMeta.count({ where: { meta: { usuarioId: u } } }) },
    DIVIDAS: { eventos: ['DIVIDA'], contar: (u) => prisma.divida.count({ where: { usuarioId: u } }) },
    DIVIDAS_EU_DEVO_QUITADAS: {
        eventos: ['DIVIDA'],
        contar: (u) => prisma.divida.count({ where: { usuarioId: u, direcao: 'EU_DEVO', quitada: true } }),
    },
    DIVIDAS_ME_DEVEM_QUITADAS: {
        eventos: ['DIVIDA'],
        contar: (u) => prisma.divida.count({ where: { usuarioId: u, direcao: 'ME_DEVEM', quitada: true } }),
    },
    DIVIDAS_PONTUAIS: { eventos: ['DIVIDA'], contar: contarDividasPontuais },
    QUIZZES_CONCLUIDOS: {
        eventos: ['QUIZ'],
        contar: (u) => prisma.quizDiario.count({ where: { usuarioId: u, status: 'CONCLUIDO' } }),
    },
    QUIZZES_PERFEITOS: {
        eventos: ['QUIZ'],
        contar: (u) => prisma.quizDiario.count({ where: { usuarioId: u, status: 'CONCLUIDO', acertos: { gte: 7 } } }),
    },
    RESPOSTAS_CERTAS: {
        eventos: ['QUIZ'],
        contar: (u) => prisma.respostaQuiz.count({ where: { correta: true, quiz: { usuarioId: u } } }),
    },
    DESAFIOS_CONCLUIDOS: {
        eventos: ['DESAFIO'],
        contar: (u) => prisma.desafioMensal.count({ where: { usuarioId: u, status: 'CONCLUIDO' } }),
    },
    DESAFIOS_DIFICEIS_CONCLUIDOS: {
        eventos: ['DESAFIO'],
        contar: (u) => prisma.desafioMensal.count({ where: { usuarioId: u, status: 'CONCLUIDO', dificuldade: 'DIFICIL' } }),
    },
    VIAGENS: { eventos: ['VIAGEM'], contar: (u) => prisma.viagem.count({ where: { usuarioId: u } }) },
    VIAGENS_COM_META_CONCLUIDA: {
        eventos: ['VIAGEM', 'META', 'APORTE'],
        contar: (u) => prisma.viagem.count({ where: { usuarioId: u, meta: { status: 'CONCLUIDA' } } }),
    },
    VIAGENS_MOEDA_ESTRANGEIRA: {
        eventos: ['VIAGEM'],
        contar: (u) => prisma.viagem.count({ where: { usuarioId: u, moeda: { not: 'BRL' } } }),
    },
    GRUPOS: { eventos: ['GRUPO'], contar: contarGrupos },
    DIVISOES: { eventos: ['DIVISAO'], contar: (u) => prisma.divisao.count({ where: { usuarioId: u } }) },
};

const mesDeData = (data) => formatDateOnly(data).slice(0, 7);

/** Contexto preguiçoso: cada fonte é consultada na primeira vez que um critério pede. */
const criarContexto = (usuarioId, { evento = null, hoje = hojeSp() } = {}) => {
    const cache = new Map();
    const memo = (chave, fn) => {
        if (!cache.has(chave)) cache.set(chave, fn());
        return cache.get(chave);
    };

    const contexto = {
        usuarioId,
        evento,
        hoje,
        contar: (fonte) => memo(`contar:${fonte}`, () => FONTES[fonte].contar(usuarioId)),
        sequencia: () => prisma.sequencia.findUnique({ where: { usuarioId } }),
        diasAtivos: () =>
            memo('diasAtivos', async () => {
                const linhas = await prisma.diaAtivo.findMany({ where: { usuarioId }, select: { dia: true } });
                return linhas.map((l) => dateParaDia(l.dia));
            }),
        transacoes: () =>
            memo('transacoes', () =>
                prisma.transacao.findMany({
                    where: { AND: [{ usuarioId }, semAjusteImportacao] },
                    select: { tipo: true, recurso: true, recursoDestino: true, valor: true, data: true, categoriaId: true },
                })
            ),
        meses: () =>
            memo('meses', async () => {
                const [transacoes, orcamentos, aportes, desafios, diasAtivos, alertas] = await Promise.all([
                    contexto.transacoes(),
                    prisma.orcamento.findMany({
                        where: { usuarioId },
                        select: { categoriaId: true, mesReferencia: true, limiteValor: true },
                    }),
                    prisma.aporteMeta.findMany({ where: { meta: { usuarioId } }, select: { data: true } }),
                    prisma.desafioMensal.findMany({
                        where: { usuarioId, status: 'CONCLUIDO' },
                        select: { mes: true, ano: true },
                    }),
                    contexto.diasAtivos(),
                    prisma.notificacao.findMany({
                        where: { usuarioId, tipo: 'ALERTA_ORCAMENTO' },
                        select: { metadados: true },
                    }),
                ]);
                return regras.agregarMeses({
                    mesAtual: hoje.slice(0, 7),
                    transacoes: transacoes.map((t) => ({ ...t, mes: mesDeData(t.data) })),
                    orcamentos: orcamentos.map((o) => ({
                        mes: dateParaDia(o.mesReferencia).slice(0, 7),
                        categoriaId: o.categoriaId,
                        limite: o.limiteValor,
                    })),
                    aportes: aportes.map((a) => mesDeData(a.data)),
                    desafios: desafios.map((d) => `${d.ano}-${String(d.mes).padStart(2, '0')}`),
                    diasAtivos,
                    alertas: alertas.map((a) => ({
                        mes: String(a.metadados?.mesReferencia ?? '').slice(0, 7),
                        categoriaId: a.metadados?.categoriaId,
                    })),
                });
            }),
        dividasEuDevo: () =>
            memo('dividasEuDevo', async () => {
                const dividas = await prisma.divida.findMany({
                    where: { usuarioId, direcao: 'EU_DEVO' },
                    select: { quitada: true, dataQuitacao: true },
                });
                return dividas.map((d) => ({
                    quitada: d.quitada,
                    dataQuitacao: d.dataQuitacao ? formatDateOnly(d.dataQuitacao) : null,
                }));
            }),
    };

    return contexto;
};

/** Critérios: eventos em que são reavaliados (`*` = qualquer um) e a medição. */
const TIPOS = {
    CONTAGEM: {
        eventos: (c) => FONTES[c.fonte].eventos,
        avaliar: async (ctx, c) => regras.resultado(await ctx.contar(c.fonte), c.min),
    },
    EVENTO: {
        eventos: (c) => [c.evento],
        avaliar: async (ctx, c) => regras.resultado(ctx.evento === c.evento ? 1 : 0, 1),
    },
    PERFIL_COMPLETO: {
        eventos: () => ['DIARIO'],
        avaliar: async (ctx) => {
            const usuario = await prisma.usuario.findUnique({
                where: { id: ctx.usuarioId },
                select: { urlAvatar: true, configuracoes: { select: { modoUso: true } } },
            });
            const itens = (usuario?.urlAvatar ? 1 : 0) + (usuario?.configuracoes?.modoUso ? 1 : 0);
            return regras.resultado(itens, 2);
        },
    },
    STREAK: {
        eventos: () => ['TRANSACAO', 'QUIZ'],
        avaliar: async (ctx, c) => regras.resultado((await ctx.sequencia())?.maiorSequencia ?? 0, c.min),
    },
    RECOMECO: {
        eventos: () => ['TRANSACAO', 'QUIZ'],
        avaliar: async (ctx, c) => regras.avaliarRecomeco(await ctx.diasAtivos(), c),
    },
    MES_ALGUM: {
        eventos: (c) => (regras.REGRAS_MES[c.regra].incluiMesAtual ? ['DIARIO', 'MENSAL'] : ['MENSAL']),
        avaliar: async (ctx, c) => regras.avaliarMesAlgum(await ctx.meses(), c),
    },
    MESES_SEGUIDOS: {
        eventos: () => ['MENSAL'],
        avaliar: async (ctx, c) => regras.avaliarMesesSeguidos(await ctx.meses(), c),
    },
    ORCAMENTOS_NO_MES: {
        eventos: () => ['ORCAMENTO'],
        avaliar: async (ctx, c) => {
            const grupos = await prisma.orcamento.groupBy({
                by: ['mesReferencia'],
                where: { usuarioId: ctx.usuarioId },
                _count: { _all: true },
            });
            return regras.resultado(Math.max(0, ...grupos.map((g) => g._count._all)), c.min);
        },
    },
    ZEROU_DIVIDAS: {
        eventos: () => ['DIVIDA'],
        avaliar: async (ctx) => regras.avaliarZerouDividas(await ctx.dividasEuDevo()),
    },
    LIVRE: {
        eventos: () => ['DIARIO'],
        avaliar: async (ctx, c) => regras.avaliarLivre(await ctx.dividasEuDevo(), ctx.hoje, c),
    },
    RESERVA: {
        eventos: () => ['DIARIO'],
        avaliar: async (ctx, c) => {
            const [meses, transacoes] = await Promise.all([ctx.meses(), ctx.transacoes()]);
            return regras.avaliarReserva(meses, calcularSaldosPorRecurso(transacoes).POUPANCA ?? 0, c);
        },
    },
    MARATONA: {
        eventos: () => ['QUIZ'],
        avaliar: async (ctx, c) => {
            const quizzes = await prisma.quizDiario.findMany({
                where: { usuarioId: ctx.usuarioId, status: 'CONCLUIDO' },
                select: { dia: true },
            });
            return regras.avaliarMaratona(quizzes.map((q) => dateParaDia(q.dia)), c);
        },
    },
    ENCICLOPEDIA: {
        eventos: () => ['QUIZ'],
        avaliar: async (ctx) => {
            const [temas, acertados] = await Promise.all([
                prisma.perguntaQuiz.findMany({ where: { ativa: true }, select: { tema: true }, distinct: ['tema'] }),
                prisma.respostaQuiz.findMany({
                    where: { correta: true, quiz: { usuarioId: ctx.usuarioId } },
                    select: { tema: true },
                    distinct: ['tema'],
                }),
            ]);
            const todos = new Set(temas.map((t) => t.tema));
            const certos = acertados.filter((a) => todos.has(a.tema)).length;
            return regras.resultado(certos, todos.size);
        },
    },
    ELO: {
        eventos: () => ['*'],
        avaliar: async (ctx, c) => {
            const minimo = ELOS.find((e) => e.tier === c.tier).xp;
            return regras.resultado((await ctx.sequencia())?.xp ?? 0, minimo);
        },
    },
};

/** O critério é reavaliado neste evento? `TUDO` reavalia todos. */
const escuta = (criterio, evento) => {
    if (evento === 'TUDO') return true;
    const eventos = TIPOS[criterio.tipo]?.eventos(criterio) ?? [];
    return eventos.includes('*') || eventos.includes(evento);
};

const avaliarCriterio = (ctx, criterio) => TIPOS[criterio.tipo].avaliar(ctx, criterio);

module.exports = {
    FONTES,
    TIPOS,
    criarContexto,
    escuta,
    avaliarCriterio,
};
