const prisma = require('../../config/database');
const logger = require('../../utils/logger');
const { formatDateOnly, monthRangeInTimezone } = require('../../utils/dateTimezone');
const { AJUSTE_SALDO_IMPORTACAO_DESCRICAO } = require('../../utils/importBeneficioUtils');
const notificationService = require('../notificationService');
const moduloService = require('./moduloService');
const xpService = require('./xpService');
const conquistasService = require('./conquistasService');
const modelos = require('./challengeModels');
const { calcularElo } = require('./eloService');
const { criarRng } = require('./rng');
const { hojeSp, diaParaDate } = require('./diaSaoPaulo');
const { mesAnterior, diasNoMes } = require('./achievementRules');

/**
 * Desafios mensais (PULSO-TASK-263): um por usuário por mês, escolhido por regras sobre os últimos
 * 3 meses (`challengeModels.js`), com progresso recalculado nos eventos e no job diário.
 */

const MESES_DE_ANALISE = 3;
const TAMANHO_LOTE = 100;
const LIMITE_HISTORICO = 12;

const semAjusteImportacao = {
    OR: [{ descricao: null }, { descricao: { not: AJUSTE_SALDO_IMPORTACAO_DESCRICAO } }],
};

const num = (v) => Number(v) || 0;
const arred = (v) => Math.round(v * 100) / 100;

const doMes = (mes) => {
    const [ano, m] = mes.split('-').map(Number);
    return { ano, mes: m };
};
const chaveDoMes = ({ ano, mes }) => `${ano}-${String(mes).padStart(2, '0')}`;
const ultimoDia = (mes) => `${mes}-${String(diasNoMes(mes)).padStart(2, '0')}`;
const limitesDoMes = (mes) => {
    const { ano, mes: m } = doMes(mes);
    return monthRangeInTimezone(ano, m);
};
const intervaloDeDias = (mes) => ({ gte: diaParaDate(`${mes}-01`), lte: diaParaDate(ultimoDia(mes)) });

// ---------------------------------------------------------------------------------------------
// Análise do histórico (escolha do desafio)
// ---------------------------------------------------------------------------------------------

const mesesAnteriores = (mesAtual, quantidade) => {
    const lista = [];
    let mes = mesAtual;
    for (let i = 0; i < quantidade; i += 1) {
        mes = mesAnterior(mes);
        lista.unshift(mes);
    }
    return lista;
};

/** Números dos últimos 3 meses fechados + situação atual (orçamentos, metas, dívidas). */
const analisarHistorico = async (usuarioId, mesAtual) => {
    const meses = mesesAnteriores(mesAtual, MESES_DE_ANALISE);
    const inicio = limitesDoMes(meses[0]).inicio;
    const fim = limitesDoMes(meses.at(-1)).fim;
    const diasIntervalo = { gte: diaParaDate(`${meses[0]}-01`), lte: diaParaDate(ultimoDia(meses.at(-1))) };

    const [transacoes, diasAtivos, quizzes, orcamentos, metas, dividas, recorrentes] = await Promise.all([
        prisma.transacao.findMany({
            where: { AND: [{ usuarioId, tipo: { in: ['RECEITA', 'DESPESA'] }, data: { gte: inicio, lte: fim } }, semAjusteImportacao] },
            select: { tipo: true, valor: true, data: true, categoriaId: true, recorrente: true, paiId: true },
        }),
        prisma.diaAtivo.findMany({ where: { usuarioId, dia: diasIntervalo }, select: { dia: true } }),
        prisma.quizDiario.findMany({ where: { usuarioId, status: 'CONCLUIDO', dia: diasIntervalo }, select: { dia: true } }),
        prisma.orcamento.findMany({ where: { usuarioId, mesReferencia: diaParaDate(`${mesAtual}-01`) }, select: { limiteValor: true } }),
        prisma.meta.findMany({ where: { usuarioId, status: 'ATIVA' }, select: { valorAlvo: true, valorAtual: true } }),
        prisma.divida.findMany({
            where: { usuarioId, direcao: 'EU_DEVO', quitada: false },
            select: { valor: true, pagamentos: { select: { valor: true } } },
        }),
        prisma.transacao.count({ where: { usuarioId, tipo: 'RECEITA', recorrente: true } }),
    ]);

    const idsDeCategoria = [...new Set(transacoes.filter((t) => t.tipo === 'DESPESA' && t.categoriaId).map((t) => t.categoriaId))];
    const nomes = idsDeCategoria.length
        ? await prisma.categoria.findMany({ where: { id: { in: idsDeCategoria } }, select: { id: true, nome: true } })
        : [];
    const nomePorId = new Map(nomes.map((c) => [c.id, c.nome]));

    const diaDoMes = (data) => formatDateOnly(data);
    const analiseMeses = meses.map((mes) => {
        const doPeriodo = transacoes.filter((t) => diaDoMes(t.data).slice(0, 7) === mes);
        const despesas = doPeriodo.filter((t) => t.tipo === 'DESPESA');
        const categorias = new Map();
        for (const t of despesas) {
            if (!t.categoriaId || !nomePorId.has(t.categoriaId)) continue;
            const c = categorias.get(t.categoriaId) ?? { id: t.categoriaId, nome: nomePorId.get(t.categoriaId), valor: 0, fixo: 0 };
            c.valor += num(t.valor);
            if (t.recorrente || t.paiId) c.fixo += num(t.valor);
            categorias.set(t.categoriaId, c);
        }
        return {
            mes,
            diasNoMes: diasNoMes(mes),
            receitas: arred(doPeriodo.filter((t) => t.tipo === 'RECEITA').reduce((s, t) => s + num(t.valor), 0)),
            despesas: arred(despesas.reduce((s, t) => s + num(t.valor), 0)),
            diasComDespesa: new Set(despesas.map((t) => diaDoMes(t.data))).size,
            diasAtivos: diasAtivos.filter((d) => formatDateOnly(d.dia).slice(0, 7) === mes).length,
            quizzes: quizzes.filter((q) => formatDateOnly(q.dia).slice(0, 7) === mes).length,
            categorias: [...categorias.values()],
        };
    });

    return {
        mesAtual,
        meses: analiseMeses,
        receitaRecorrente: recorrentes > 0,
        orcamentos: { quantidade: orcamentos.length, totalLimites: orcamentos.reduce((s, o) => s + num(o.limiteValor), 0) },
        metas: {
            quantidade: metas.length,
            faltaTotal: metas.reduce((s, m) => s + Math.max(0, num(m.valorAlvo) - num(m.valorAtual)), 0),
        },
        dividas: {
            quantidade: dividas.length,
            saldoTotal: dividas.reduce((s, d) => s + Math.max(0, num(d.valor) - d.pagamentos.reduce((p, x) => p + num(x.valor), 0)), 0),
        },
    };
};

// ---------------------------------------------------------------------------------------------
// Medição do mês de um desafio
// ---------------------------------------------------------------------------------------------

const somaDespesas = async (usuarioId, { inicio, fim }, extra = {}) =>
    prisma.transacao.aggregate({
        where: { AND: [{ usuarioId, tipo: 'DESPESA', data: { gte: inicio, lte: fim }, ...extra }, semAjusteImportacao] },
        _sum: { valor: true },
    });

const CARREGADORES = {
    REDUZIR_CATEGORIA: async (usuarioId, mes, desafio) => {
        const { _sum } = await somaDespesas(usuarioId, limitesDoMes(mes), { categoriaId: desafio.criterio?.categoriaId });
        return { gasto: num(_sum.valor) };
    },

    ORCAMENTO_EM_DIA: async (usuarioId, mes) => {
        const limites = limitesDoMes(mes);
        const orcamentos = await prisma.orcamento.findMany({
            where: { usuarioId, mesReferencia: diaParaDate(`${mes}-01`) },
            select: { categoriaId: true, limiteValor: true },
        });
        if (!orcamentos.length) return { orcamentos: [] };
        const gastos = await prisma.transacao.groupBy({
            by: ['categoriaId'],
            where: {
                AND: [
                    { usuarioId, tipo: 'DESPESA', categoriaId: { in: orcamentos.map((o) => o.categoriaId) }, data: { gte: limites.inicio, lte: limites.fim } },
                    semAjusteImportacao,
                ],
            },
            _sum: { valor: true },
        });
        const gastoPorCategoria = new Map(gastos.map((g) => [g.categoriaId, num(g._sum.valor)]));
        return {
            orcamentos: orcamentos.map((o) => ({ limite: num(o.limiteValor), gasto: gastoPorCategoria.get(o.categoriaId) ?? 0 })),
        };
    },

    DIAS_ATIVOS: async (usuarioId, mes) => ({ dias: await prisma.diaAtivo.count({ where: { usuarioId, dia: intervaloDeDias(mes) } }) }),

    GUARDAR_RECEITA: async (usuarioId, mes) => {
        const { inicio, fim } = limitesDoMes(mes);
        const grupos = await prisma.transacao.groupBy({
            by: ['tipo'],
            where: { AND: [{ usuarioId, tipo: { in: ['RECEITA', 'DESPESA'] }, data: { gte: inicio, lte: fim } }, semAjusteImportacao] },
            _sum: { valor: true },
        });
        const total = (tipo) => num(grupos.find((g) => g.tipo === tipo)?._sum.valor);
        return { receitas: total('RECEITA'), despesas: total('DESPESA') };
    },

    APORTAR_META: async (usuarioId, mes) => {
        const { inicio, fim } = limitesDoMes(mes);
        const { _sum } = await prisma.aporteMeta.aggregate({
            where: { meta: { usuarioId }, data: { gte: inicio, lte: fim } },
            _sum: { valor: true },
        });
        return { total: num(_sum.valor) };
    },

    DIAS_SEM_GASTO: async (usuarioId, mes, desafio, { fechado, hoje }) => {
        const { inicio, fim } = limitesDoMes(mes);
        const despesas = await prisma.transacao.findMany({
            where: { AND: [{ usuarioId, tipo: 'DESPESA', data: { gte: inicio, lte: fim } }, semAjusteImportacao] },
            select: { data: true },
        });
        const comGasto = new Set(despesas.map((t) => formatDateOnly(t.data)));
        let dias = 0;
        for (let d = 1; d <= diasNoMes(mes); d += 1) {
            const dia = `${mes}-${String(d).padStart(2, '0')}`;
            if (!fechado && dia >= hoje) break;
            if (!comGasto.has(dia)) dias += 1;
        }
        return { dias };
    },

    QUIZ_DO_MES: async (usuarioId, mes) => ({
        quizzes: await prisma.quizDiario.count({ where: { usuarioId, status: 'CONCLUIDO', dia: intervaloDeDias(mes) } }),
    }),

    QUITAR_PARCELA: async (usuarioId, mes) => {
        const { inicio, fim } = limitesDoMes(mes);
        const pagamentos = await prisma.pagamentoDivida.findMany({
            where: { divida: { usuarioId, direcao: 'EU_DEVO' }, dataPagamento: { gte: inicio, lte: fim } },
            select: { dataPagamento: true, divida: { select: { prazoDevolucao: true } } },
        });
        const emDia = pagamentos.filter(
            (p) => !p.divida.prazoDevolucao || formatDateOnly(p.dataPagamento) <= formatDateOnly(p.divida.prazoDevolucao)
        );
        return { pagos: emDia.length };
    },
};

const mesDoDesafio = (desafio) => chaveDoMes(desafio);

/** Mede o desafio no estado atual: `{ atual, alvo, progresso, atingido, perdido, situacao }`. */
const medirDesafio = async (desafio, { hoje = hojeSp() } = {}) => {
    const mes = mesDoDesafio(desafio);
    const mesHoje = hoje.slice(0, 7);
    const fechado = mes < mesHoje;
    const fracaoDoMes = fechado ? 1 : mes > mesHoje ? 0 : Number(hoje.slice(8, 10)) / diasNoMes(mes);
    const dados = await CARREGADORES[desafio.modelo](desafio.usuarioId, mes, desafio, { fechado, hoje });
    return { ...modelos.medir(desafio.modelo, desafio, dados, { fechado, fracaoDoMes }), fechado };
};

// ---------------------------------------------------------------------------------------------
// Resposta da API
// ---------------------------------------------------------------------------------------------

const diasRestantes = (desafio, hoje) => {
    const mes = mesDoDesafio(desafio);
    if (mes < hoje.slice(0, 7)) return 0;
    return Math.max(0, diasNoMes(mes) - Number(hoje.slice(8, 10)));
};

const paraResposta = (desafio, { hoje = hojeSp(), medicao = null } = {}) => {
    const finalizado = desafio.status !== 'ATIVO';
    return {
        id: desafio.id,
        mes: desafio.mes,
        ano: desafio.ano,
        modelo: desafio.modelo,
        titulo: desafio.titulo,
        descricao: desafio.descricao,
        dificuldade: desafio.dificuldade,
        recompensaXp: desafio.recompensaXp,
        unidade: modelos.MODELOS[desafio.modelo]?.unidade ?? 'QUANTIDADE',
        fechamento: Boolean(modelos.MODELOS[desafio.modelo]?.fechamento),
        alvo: num(desafio.alvo),
        atual: num(desafio.atual),
        progresso: num(desafio.progresso),
        status: desafio.status,
        situacao: finalizado ? desafio.status : (medicao?.situacao ?? 'NO_CAMINHO'),
        diasRestantes: finalizado ? 0 : diasRestantes(desafio, hoje),
        concluidoEm: desafio.concluidoEm ? desafio.concluidoEm.toISOString() : null,
    };
};

// ---------------------------------------------------------------------------------------------
// Ciclo de vida: conclusão, recálculo, fechamento
// ---------------------------------------------------------------------------------------------

/** Conclui uma única vez: status, XP, notificação e conquistas de Desafios. */
const concluir = async (desafio, medicao) => {
    const { count } = await prisma.desafioMensal.updateMany({
        where: { id: desafio.id, status: 'ATIVO' },
        data: {
            status: 'CONCLUIDO',
            concluido: true,
            concluidoEm: new Date(),
            atual: medicao.atual,
            alvo: medicao.alvo,
            progresso: 100,
        },
    });
    if (count !== 1) return false;

    await xpService.concederXp(desafio.usuarioId, {
        origem: 'DESAFIO',
        xp: desafio.recompensaXp,
        referenciaId: desafio.id,
        descricao: `Desafio concluído: ${desafio.titulo}`,
    });
    await notificationService.criarNotificacao(desafio.usuarioId, {
        tipo: 'CONQUISTA',
        titulo: 'Desafio concluído!',
        mensagem: `${desafio.titulo} — +${desafio.recompensaXp} XP`,
        linkAcao: '/achievements',
        metadados: { desafioId: desafio.id, modelo: desafio.modelo },
    });
    await conquistasService.avaliarEvento(desafio.usuarioId, 'DESAFIO');
    return true;
};

/**
 * Recalcula um desafio ativo. Conclui quando cumpre (nos de fechamento, só com o mês fechado) e
 * marca `NAO_CONCLUIDO` (sem penalidade) se o mês fechou sem cumprir.
 * Devolve `{ desafio, medicao }` com o registro atualizado.
 */
const recalcular = async (desafio, { hoje = hojeSp() } = {}) => {
    if (desafio.status !== 'ATIVO') return { desafio, medicao: null };

    const medicao = await medirDesafio(desafio, { hoje });

    if (medicao.atingido) {
        await concluir(desafio, medicao);
        const atualizado = await prisma.desafioMensal.findUnique({ where: { id: desafio.id } });
        return { desafio: atualizado ?? desafio, medicao };
    }

    const mudou =
        medicao.fechado ||
        num(desafio.atual) !== medicao.atual ||
        num(desafio.progresso) !== medicao.progresso ||
        num(desafio.alvo) !== medicao.alvo;
    if (!mudou) return { desafio, medicao };

    const dados = {
        atual: medicao.atual,
        alvo: medicao.alvo,
        progresso: medicao.progresso,
        ...(medicao.fechado && { status: 'NAO_CONCLUIDO' }),
    };
    const atualizado = await prisma.desafioMensal.update({ where: { id: desafio.id }, data: dados });
    return { desafio: atualizado, medicao };
};

/** Fecha os desafios de meses anteriores ainda ativos (idempotente). */
const fecharPendentes = async (usuarioId, { hoje = hojeSp() } = {}) => {
    const { ano, mes } = doMes(hoje.slice(0, 7));
    const pendentes = await prisma.desafioMensal.findMany({
        where: { usuarioId, status: 'ATIVO', OR: [{ ano: { lt: ano } }, { ano, mes: { lt: mes } }] },
    });
    for (const desafio of pendentes) await recalcular(desafio, { hoje });
    return pendentes.length;
};

// ---------------------------------------------------------------------------------------------
// Geração
// ---------------------------------------------------------------------------------------------

/**
 * Devolve o desafio do mês, gerando se ainda não existe. Idempotente: duas chamadas no mesmo mês
 * (ou duas corridas simultâneas) dão o mesmo desafio. Módulo desligado: `null`.
 */
const garantirDesafio = async (usuarioId, { hoje = hojeSp() } = {}) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return null;

    const mesAtual = hoje.slice(0, 7);
    const chave = doMes(mesAtual);
    const buscar = () => prisma.desafioMensal.findUnique({ where: { usuarioId_mes_ano: { usuarioId, mes: chave.mes, ano: chave.ano } } });

    const existente = await buscar();
    if (existente) return { desafio: existente, criado: false };

    const [sequencia, anterior, analise] = await Promise.all([
        prisma.sequencia.findUnique({ where: { usuarioId }, select: { xp: true } }),
        prisma.desafioMensal.findFirst({
            where: { usuarioId, modelo: { not: null }, OR: [{ ano: { lt: chave.ano } }, { ano: chave.ano, mes: { lt: chave.mes } }] },
            orderBy: [{ ano: 'desc' }, { mes: 'desc' }],
            select: { modelo: true },
        }),
        analisarHistorico(usuarioId, mesAtual),
    ]);

    const escolha = modelos.escolherModelo(analise, {
        dificuldade: modelos.dificuldadeDoElo(calcularElo(sequencia?.xp ?? 0).tier),
        anterior: anterior?.modelo ?? null,
        rng: criarRng(`${usuarioId}:${mesAtual}`),
    });

    try {
        const criado = await prisma.desafioMensal.create({
            data: {
                usuarioId,
                mes: chave.mes,
                ano: chave.ano,
                modelo: escolha.modelo,
                titulo: escolha.titulo,
                descricao: escolha.descricao,
                criterio: { modelo: escolha.modelo, ...escolha.criterio },
                dificuldade: escolha.dificuldade,
                recompensaXp: modelos.XP_POR_DIFICULDADE[escolha.dificuldade],
                alvo: escolha.alvo,
            },
        });
        return { desafio: criado, criado: true };
    } catch (error) {
        if (error?.code === 'P2002') return { desafio: await buscar(), criado: false };
        throw error;
    }
};

const obterOuGerarDesafio = async (usuarioId, opcoes) => (await garantirDesafio(usuarioId, opcoes))?.desafio ?? null;

// ---------------------------------------------------------------------------------------------
// Pontos de entrada
// ---------------------------------------------------------------------------------------------

/**
 * Tela e resumo: fecha o que ficou de meses anteriores, gera o do mês e atualiza o progresso.
 * Módulo desligado: `null`.
 */
const obterDesafioAtual = async (usuarioId, { hoje = hojeSp() } = {}) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return null;
    await fecharPendentes(usuarioId, { hoje });
    const desafio = await obterOuGerarDesafio(usuarioId, { hoje });
    if (!desafio) return null;
    const { desafio: atualizado, medicao } = await recalcular(desafio, { hoje });
    return paraResposta(atualizado, { hoje, medicao });
};

/** Evento que mexe no progresso (`TRANSACAO`, `APORTE`, `QUIZ`, `DIVIDA`, `ORCAMENTO`, `DIARIO`). */
const atualizarProgresso = async (usuarioId, evento, { hoje = hojeSp() } = {}) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return null;
    const chave = doMes(hoje.slice(0, 7));
    const desafio = await prisma.desafioMensal.findUnique({
        where: { usuarioId_mes_ano: { usuarioId, mes: chave.mes, ano: chave.ano } },
    });
    if (!desafio || desafio.status !== 'ATIVO' || !modelos.escuta(desafio.modelo, evento)) return null;
    return recalcular(desafio, { hoje });
};

/** Desafios encerrados e o atual, do mais recente para o mais antigo. */
const listarHistorico = async (usuarioId, { limite = LIMITE_HISTORICO, hoje = hojeSp() } = {}) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) return { ativa: false, desafios: [] };
    const desafios = await prisma.desafioMensal.findMany({
        where: { usuarioId },
        orderBy: [{ ano: 'desc' }, { mes: 'desc' }],
        take: limite,
    });
    return { ativa: true, desafios: desafios.map((d) => paraResposta(d, { hoje })) };
};

/**
 * Job diário: fecha o mês anterior (dia 1 ou o que ficou pendente), gera o desafio do mês e
 * recalcula o progresso, para quem tem o módulo ligado. Em lotes e idempotente.
 */
const executarJobDiario = async ({ hoje = hojeSp() } = {}) => {
    const resumo = { usuarios: 0, gerados: 0, fechados: 0, concluidos: 0, falhas: 0 };
    let cursor;

    for (;;) {
        const usuarios = await prisma.usuario.findMany({
            where: { OR: [{ configuracoes: null }, { configuracoes: { gamificacaoAtiva: true } }] },
            select: { id: true },
            orderBy: { id: 'asc' },
            take: TAMANHO_LOTE,
            ...(cursor && { cursor: { id: cursor }, skip: 1 }),
        });
        if (!usuarios.length) break;

        for (const { id } of usuarios) {
            resumo.usuarios += 1;
            try {
                resumo.fechados += await fecharPendentes(id, { hoje });
                const garantido = await garantirDesafio(id, { hoje });
                if (!garantido) continue;
                const { desafio, criado } = garantido;
                if (criado) resumo.gerados += 1;
                const { desafio: depois } = await recalcular(desafio, { hoje });
                if (depois.status === 'CONCLUIDO' && desafio.status === 'ATIVO') resumo.concluidos += 1;
            } catch (error) {
                resumo.falhas += 1;
                logger.error(`[gamificacao] job de desafios falhou para ${id}: ${error?.message ?? error}`);
            }
        }

        cursor = usuarios.at(-1).id;
        if (usuarios.length < TAMANHO_LOTE) break;
    }

    return resumo;
};

module.exports = {
    analisarHistorico,
    medirDesafio,
    obterOuGerarDesafio,
    obterDesafioAtual,
    atualizarProgresso,
    fecharPendentes,
    listarHistorico,
    executarJobDiario,
    paraResposta,
};
