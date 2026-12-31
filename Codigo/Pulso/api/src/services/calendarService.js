const prisma = require('../config/database');
const AppError = require('../utils/appError');
const { mapTransacao } = require('../utils/transactionMapper');
const { mapLembrete } = require('../utils/reminderMapper');
const {
    mesReferenciaFromQuery,
    // intervaloDoMes, // PULSO-TASK-235 (BUG-21): limites do resumo no fuso do servidor
    intervaloDoMesNoFuso,
    mesAnterior,
    mesReferenciaToQuery,
} = require('../utils/monthUtils');
const reminderRepository = require('../repositories/reminderRepository');
const { startOfDay, endOfDay, diasAteVencimento } = require('./reminderService');
const {
    formatDateOnly,
    monthRangeInTimezone,
    todayInTimezone,
} = require('../utils/dateTimezone');
const {
    obterRecebimentosFixosConfig,
    recebimentosFixosNoDia,
    aplicarMarcadoresRecebimentoFixo,
} = require('../utils/fixedIncomeUtils');
const {
    mergeWhere,
    whereExcluiAjusteSaldoImportacao,
} = require('../repositories/transactionRepository');

const includeTransacao = {
    categoria: true,
    tags: { include: { tag: true } },
};

const dayKey = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const emptyDayMarker = () => ({
    receitas: 0,
    despesas: 0,
    lembretes: 0,
    temReceita: false,
    temDespesa: false,
    temLembrete: false,
    temRecebimentoFixo: false,
    recebimentosFixos: [],
});

const obterResumoMes = async (usuarioId, inicio, fim) => {
    const agregados = await prisma.transacao.groupBy({
        by: ['tipo'],
        where: mergeWhere(
            {
                usuarioId,
                data: { gte: inicio, lte: fim },
            },
            whereExcluiAjusteSaldoImportacao
        ),
        _sum: { valor: true },
        _count: { id: true },
    });

    let receitasTotal = 0;
    let despesasTotal = 0;
    let totalTransacoes = 0;

    for (const row of agregados) {
        const valor = Number(row._sum.valor ?? 0);
        totalTransacoes += row._count.id;
        if (row.tipo === 'RECEITA') receitasTotal += valor;
        if (row.tipo === 'DESPESA') despesasTotal += valor;
    }

    return {
        receitasTotal,
        despesasTotal,
        saldo: receitasTotal - despesasTotal,
        totalTransacoes,
    };
};

// PRD-10 (PULSO-TASK-192): por padrão o calendário mostra só lembretes futuros (RN-100):
// não pagos e com vencimento >= hoje no fuso do app. `incluirHistorico` traz vencidos e pagos.
const querIncluirHistorico = (query = {}) =>
    query.incluirHistorico === true || query.incluirHistorico === 'true';

const ehLembreteFuturo = (lembrete, hoje = todayInTimezone()) =>
    !lembrete.pago && formatDateOnly(lembrete.dataVencimento) >= hoje;

const filtrarLembretes = (lembretes, incluirHistorico) => {
    if (incluirHistorico) return lembretes;
    const hoje = todayInTimezone();
    return lembretes.filter((lembrete) => ehLembreteFuturo(lembrete, hoje));
};

const obterMarcadoresDias = async (usuarioId, inicio, fim, { incluirHistorico = false } = {}) => {
    const [transacoes, todosLembretes] = await Promise.all([
        prisma.transacao.findMany({
            where: { usuarioId, data: { gte: inicio, lte: fim } },
            select: { data: true, tipo: true, valor: true },
        }),
        reminderRepository.listarPorUsuario(usuarioId, { inicio, fim }),
    ]);
    const lembretes = filtrarLembretes(todosLembretes, incluirHistorico);

    const dias = {};

    for (const tx of transacoes) {
        // const key = dayKey(tx.data); // PULSO-TASK-193 (BUG-21): dia no fuso do servidor
        const key = formatDateOnly(tx.data);
        if (!dias[key]) dias[key] = emptyDayMarker();
        const valor = Number(tx.valor);
        if (tx.tipo === 'RECEITA') {
            dias[key].receitas += valor;
            dias[key].temReceita = true;
        } else if (tx.tipo === 'DESPESA') {
            dias[key].despesas += valor;
            dias[key].temDespesa = true;
        }
    }

    for (const lembrete of lembretes) {
        const key = formatDateOnly(lembrete.dataVencimento);
        if (!dias[key]) dias[key] = emptyDayMarker();
        dias[key].lembretes += 1;
        dias[key].temLembrete = true;
    }

    return dias;
};

const obterVisaoMes = async (usuarioId, query) => {
    // PULSO-TASK-193 (BUG-21): mês padrão e dias do calendário no fuso do app.
    // const mesReferencia = mesReferenciaFromQuery(query.mes);
    const mesReferencia = mesReferenciaFromQuery(query.mes || todayInTimezone().slice(0, 7));
    // PULSO-TASK-235 (BUG-21): resumo do mês e do mês anterior também no fuso do app.
    // const { inicio, fim } = intervaloDoMes(mesReferencia);
    const { inicio, fim } = intervaloDoMesNoFuso(mesReferencia);
    const mesAnteriorRef = mesAnterior(mesReferencia);
    // const { inicio: inicioAnterior, fim: fimAnterior } = intervaloDoMes(mesAnteriorRef);
    const { inicio: inicioAnterior, fim: fimAnterior } = intervaloDoMesNoFuso(mesAnteriorRef);
    const intervaloDias = monthRangeInTimezone(
        mesReferencia.getFullYear(),
        mesReferencia.getMonth() + 1
    );

    const incluirHistorico = querIncluirHistorico(query);

    const [resumo, resumoAnterior, dias, proximosVencimentos, config] = await Promise.all([
        obterResumoMes(usuarioId, inicio, fim),
        obterResumoMes(usuarioId, inicioAnterior, fimAnterior),
        // obterMarcadoresDias(usuarioId, inicio, fim),
        obterMarcadoresDias(usuarioId, intervaloDias.inicio, intervaloDias.fim, { incluirHistorico }),
        // reminderRepository.listarProximos(usuarioId, { limite: 10 }), // PRD-10: incluía vencidos
        reminderRepository.listarProximos(usuarioId, {
            // com 10, dez contas vencidas escondiam as da semana e a soma dos próximos dias saía menor
            limite: 50,
            aPartirDe: incluirHistorico ? undefined : startOfDay(todayInTimezone()),
        }),
        prisma.configuracaoUsuario.findUnique({ where: { usuarioId } }),
    ]);

    const recebimentosFixos = obterRecebimentosFixosConfig(config);
    aplicarMarcadoresRecebimentoFixo(
        dias,
        recebimentosFixos,
        mesReferencia.getFullYear(),
        mesReferencia.getMonth() + 1
    );

    const buildVariacao = (atual, anterior, modo = 'percentual') => {
        if (modo === 'contagem') {
            const diff = atual - anterior;
            if (diff === 0) return { tipo: 'igual' };
            return { tipo: 'contagem', valor: diff };
        }

        if (atual === anterior) return { tipo: 'igual' };
        if (anterior === 0) {
            if (atual === 0) return { tipo: 'sem_base' };
            return { tipo: 'valor_novo', valor: atual };
        }

        return {
            tipo: 'percentual',
            valor: Math.round(((atual - anterior) / Math.abs(anterior)) * 10000) / 100,
        };
    };

    return {
        mes: mesReferenciaToQuery(mesReferencia),
        resumo: {
            ...resumo,
            variacaoReceitas: buildVariacao(
                resumo.receitasTotal,
                resumoAnterior.receitasTotal
            ),
            variacaoDespesas: buildVariacao(
                resumo.despesasTotal,
                resumoAnterior.despesasTotal
            ),
            variacaoSaldo: buildVariacao(resumo.saldo, resumoAnterior.saldo),
            variacaoTransacoes: buildVariacao(
                resumo.totalTransacoes,
                resumoAnterior.totalTransacoes,
                'contagem'
            ),
        },
        dias,
        proximosVencimentos: proximosVencimentos.map((item) => ({
            ...mapLembrete(item),
            diasAteVencimento: diasAteVencimento(item.dataVencimento),
        })),
        recebimentosFixos,
    };
};

const parseDataQuery = (dataStr) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dataStr)) {
        throw new AppError('Formato de data inválido. Use YYYY-MM-DD', 400);
    }
    const [year, month, day] = dataStr.split('-').map(Number);
    return new Date(year, month - 1, day);
};

const obterDetalheDia = async (usuarioId, query) => {
    const data = parseDataQuery(query.data);
    // PULSO-TASK-193 (BUG-21): `data` é meia-noite no fuso do servidor; em servidor UTC
    // isso cai no dia anterior no fuso do app. Os limites usam a string YYYY-MM-DD.
    // const inicio = startOfDay(data);
    // const fim = endOfDay(data);
    const inicio = startOfDay(query.data);
    const fim = endOfDay(query.data);

    const [transacoes, todosLembretes, config] = await Promise.all([
        prisma.transacao.findMany({
            where: { usuarioId, data: { gte: inicio, lte: fim } },
            include: includeTransacao,
            orderBy: { data: 'asc' },
        }),
        reminderRepository.listarPorUsuario(usuarioId, { inicio, fim }),
        prisma.configuracaoUsuario.findUnique({ where: { usuarioId } }),
    ]);
    const lembretes = filtrarLembretes(todosLembretes, querIncluirHistorico(query));

    const recebimentosConfig = obterRecebimentosFixosConfig(config);
    const recebimentosFixos = recebimentosFixosNoDia(
        recebimentosConfig,
        data.getFullYear(),
        data.getMonth() + 1,
        data.getDate()
    );

    let receitas = 0;
    let despesas = 0;

    for (const tx of transacoes) {
        const valor = Number(tx.valor);
        if (tx.tipo === 'RECEITA') receitas += valor;
        else if (tx.tipo === 'DESPESA') despesas += valor;
    }

    return {
        data: dayKey(data),
        transacoes: transacoes.map(mapTransacao),
        lembretes: lembretes.map((item) => ({
            ...mapLembrete(item),
            diasAteVencimento: diasAteVencimento(item.dataVencimento),
        })),
        totais: {
            receitas,
            despesas,
            saldo: receitas - despesas,
        },
        recebimentosFixos,
    };
};

module.exports = {
    obterVisaoMes,
    obterDetalheDia,
};
