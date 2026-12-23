const prisma = require('../config/database');
const AppError = require('../utils/appError');
const categoryRepository = require('../repositories/categoryRepository');
const {
    mergeWhere,
    whereExcluiAjusteSaldoImportacao,
} = require('../repositories/transactionRepository');
const { AJUSTE_SALDO_IMPORTACAO_DESCRICAO } = require('../utils/importBeneficioUtils');
const { formatDateOnly } = require('../utils/dateTimezone');
const { resolverPeriodo, diasConsiderados } = require('./reportPeriodService');

const RECURSOS_RELATORIO = ['DINHEIRO', 'VA', 'VR', 'VT', 'POUPANCA'];
const LIMITE_MAIORES_GASTOS = 5;
const LIMITE_EXPORTACAO = 10000;

const round2 = (n) => Math.round(Number(n) * 100) / 100;
const dinheiro = (n) => round2(n).toFixed(2);

/** Variação percentual; `null` quando não há base de comparação (anterior = 0). */
const variacaoPercentual = (atual, anterior) =>
    anterior === 0 ? null : round2(((atual - anterior) / Math.abs(anterior)) * 100);

const dentro = (janela, dia) => dia >= janela.inicioData && dia <= janela.fimData;

const somar = (lista) => lista.reduce((acc, tx) => acc + tx.valor, 0);

const mapCategoria = (categoria) =>
    categoria
        ? { id: categoria.id, nome: categoria.nome, cor: categoria.cor, icone: categoria.icone ?? 'Tag' }
        : null;

const descreverPeriodo = (periodo) => ({
    tipo: periodo.tipo,
    inicio: periodo.inicioData,
    fim: periodo.fimData,
    rotulo: periodo.rotulo,
    meses: periodo.meses,
    anterior: {
        inicio: periodo.anterior.inicioData,
        fim: periodo.anterior.fimData,
        rotulo: periodo.anterior.rotulo,
    },
});

/**
 * Receitas e despesas da janela de busca, já com dia/mês civis em São Paulo.
 * O ajuste de saldo da importação entra só no saldo acumulado (não é receita/despesa do mês).
 */
const buscarMovimentacoes = async (usuarioId, inicio, fim) => {
    const transacoes = await prisma.transacao.findMany({
        where: { usuarioId, tipo: { in: ['RECEITA', 'DESPESA'] }, data: { gte: inicio, lte: fim } },
        select: {
            id: true,
            tipo: true,
            valor: true,
            data: true,
            recurso: true,
            descricao: true,
            categoriaId: true,
        },
    });

    return transacoes.map((tx) => {
        const dia = formatDateOnly(tx.data);
        return {
            ...tx,
            valor: Number(tx.valor),
            dia,
            mes: dia.slice(0, 7),
            ajuste: tx.descricao === AJUSTE_SALDO_IMPORTACAO_DESCRICAO,
        };
    });
};

/** Saldo (receitas − despesas, com ajustes de importação) de tudo antes de `antesDe`. */
const buscarSaldoAntes = async (usuarioId, antesDe) => {
    const rows = await prisma.transacao.groupBy({
        by: ['tipo'],
        where: { usuarioId, tipo: { in: ['RECEITA', 'DESPESA'] }, data: { lt: antesDe } },
        _sum: { valor: true },
    });
    return rows.reduce((acc, row) => {
        const valor = Number(row._sum.valor ?? 0);
        return row.tipo === 'RECEITA' ? acc + valor : acc - valor;
    }, 0);
};

const buscarCategorias = async (usuarioId, ids) => {
    if (!ids.length) return {};
    const categorias = await prisma.categoria.findMany({
        where: { usuarioId, id: { in: ids } },
        select: { id: true, nome: true, cor: true, icone: true },
    });
    return Object.fromEntries(categorias.map((c) => [c.id, c]));
};

const totaisDaJanela = (fluxos, janela) => {
    const naJanela = fluxos.filter((tx) => dentro(janela, tx.dia));
    const receitas = somar(naJanela.filter((tx) => tx.tipo === 'RECEITA'));
    const despesas = somar(naJanela.filter((tx) => tx.tipo === 'DESPESA'));
    return { receitas, despesas, saldo: receitas - despesas };
};

const montarComparativo = (atual, anterior) => ({
    receitas: {
        atual: dinheiro(atual.receitas),
        anterior: dinheiro(anterior.receitas),
        variacaoPercentual: variacaoPercentual(atual.receitas, anterior.receitas),
    },
    despesas: {
        atual: dinheiro(atual.despesas),
        anterior: dinheiro(anterior.despesas),
        variacaoPercentual: variacaoPercentual(atual.despesas, anterior.despesas),
    },
    saldo: {
        atual: dinheiro(atual.saldo),
        anterior: dinheiro(anterior.saldo),
        variacaoValor: dinheiro(atual.saldo - anterior.saldo),
        variacaoPercentual: variacaoPercentual(atual.saldo, anterior.saldo),
    },
});

const montarSerieMensal = (movimentacoes, meses, saldoInicial) => {
    let acumulado = saldoInicial;
    return meses.map((mes) => {
        const doMes = movimentacoes.filter((tx) => tx.mes === mes);
        const fluxos = doMes.filter((tx) => !tx.ajuste);
        const receitas = somar(fluxos.filter((tx) => tx.tipo === 'RECEITA'));
        const despesas = somar(fluxos.filter((tx) => tx.tipo === 'DESPESA'));
        acumulado += doMes.reduce((acc, tx) => (tx.tipo === 'RECEITA' ? acc + tx.valor : acc - tx.valor), 0);
        return {
            mes,
            receitas: dinheiro(receitas),
            despesas: dinheiro(despesas),
            saldo: dinheiro(receitas - despesas),
            saldoAcumulado: dinheiro(acumulado),
        };
    });
};

/** Percentuais arredondados que somam exatamente 100 (a diferença vai para o maior valor). */
const percentuaisQueSomam100 = (valores, total) => {
    if (total <= 0) return valores.map(() => 0);
    const percentuais = valores.map((v) => round2((v / total) * 100));
    const diferenca = round2(100 - percentuais.reduce((a, b) => a + b, 0));
    const indiceMaior = valores.indexOf(Math.max(...valores));
    percentuais[indiceMaior] = round2(percentuais[indiceMaior] + diferenca);
    return percentuais;
};

const montarGastosPorRecurso = (despesas) => {
    const valores = RECURSOS_RELATORIO.map((recurso) =>
        somar(despesas.filter((tx) => tx.recurso === recurso))
    );
    const percentuais = percentuaisQueSomam100(valores, somar(despesas));
    return RECURSOS_RELATORIO.map((recurso, i) => ({
        recurso,
        valor: dinheiro(valores[i]),
        percentual: percentuais[i],
    }));
};

const montarMaioresGastos = (despesas, categorias) =>
    [...despesas]
        .sort((a, b) => b.valor - a.valor || b.dia.localeCompare(a.dia))
        .slice(0, LIMITE_MAIORES_GASTOS)
        .map((tx) => ({
            id: tx.id,
            descricao: tx.descricao,
            valor: dinheiro(tx.valor),
            data: tx.dia,
            recurso: tx.recurso,
            categoria: mapCategoria(categorias[tx.categoriaId]),
        }));

const somarPor = (lista, chave) =>
    lista.reduce((acc, tx) => {
        const k = tx[chave];
        if (k == null) return acc;
        acc[k] = (acc[k] ?? 0) + tx.valor;
        return acc;
    }, {});

const montarDiaMaisCaro = (despesas) => {
    const porDia = Object.entries(somarPor(despesas, 'dia'));
    if (!porDia.length) return null;
    const [data, total] = porDia.sort(([diaA, a], [diaB, b]) => b - a || diaB.localeCompare(diaA))[0];
    return { data, total: dinheiro(total) };
};

/** Categoria com o maior aumento em R$ de despesa contra o período anterior. */
const montarCategoriaQueMaisCresceu = (despesasAtuais, despesasAnteriores, categorias) => {
    const atuais = somarPor(despesasAtuais, 'categoriaId');
    const anteriores = somarPor(despesasAnteriores, 'categoriaId');
    const candidatas = Object.entries(atuais)
        .map(([id, atual]) => ({ id, atual, anterior: anteriores[id] ?? 0 }))
        .map((c) => ({ ...c, diferenca: round2(c.atual - c.anterior) }))
        .filter((c) => c.diferenca > 0)
        .sort((a, b) => b.diferenca - a.diferenca || b.atual - a.atual);
    if (!candidatas.length) return null;
    const [maior] = candidatas;
    return {
        categoria: mapCategoria(categorias[maior.id]),
        atual: dinheiro(maior.atual),
        anterior: dinheiro(maior.anterior),
        variacaoValor: dinheiro(maior.diferenca),
        variacaoPercentual: variacaoPercentual(maior.atual, maior.anterior),
    };
};

const montarCategoriasDisponiveis = (despesasGrafico, categorias) =>
    Object.entries(somarPor(despesasGrafico, 'categoriaId'))
        .filter(([id]) => categorias[id])
        .sort(([, a], [, b]) => b - a)
        .map(([id, total]) => ({ ...mapCategoria(categorias[id]), total: dinheiro(total) }));

const obterResumo = async (usuarioId, query = {}) => {
    const periodo = resolverPeriodo(query);
    const inicioBusca = new Date(Math.min(periodo.anterior.inicio, periodo.grafico.inicio));

    const [movimentacoes, saldoInicial] = await Promise.all([
        buscarMovimentacoes(usuarioId, inicioBusca, periodo.fim),
        buscarSaldoAntes(usuarioId, periodo.grafico.inicio),
    ]);

    const fluxos = movimentacoes.filter((tx) => !tx.ajuste);
    const despesas = fluxos.filter((tx) => tx.tipo === 'DESPESA');
    const despesasAtuais = despesas.filter((tx) => dentro(periodo, tx.dia));
    const despesasAnteriores = despesas.filter((tx) => dentro(periodo.anterior, tx.dia));
    const despesasGrafico = despesas.filter((tx) => dentro(periodo.grafico, tx.dia));

    const categorias = await buscarCategorias(usuarioId, [
        ...new Set(despesas.map((tx) => tx.categoriaId).filter(Boolean)),
    ]);

    const totaisAtuais = totaisDaJanela(fluxos, periodo);

    return {
        periodo: descreverPeriodo(periodo),
        comparativo: montarComparativo(totaisAtuais, totaisDaJanela(fluxos, periodo.anterior)),
        serieMensal: montarSerieMensal(
            movimentacoes.filter((tx) => dentro(periodo.grafico, tx.dia)),
            periodo.grafico.meses,
            saldoInicial
        ),
        gastosPorRecurso: montarGastosPorRecurso(despesasAtuais),
        maioresGastos: montarMaioresGastos(despesasAtuais, categorias),
        metricas: {
            mediaDiaria: dinheiro(totaisAtuais.despesas / diasConsiderados(periodo)),
            diaMaisCaro: montarDiaMaisCaro(despesasAtuais),
            categoriaQueMaisCresceu: montarCategoriaQueMaisCresceu(
                despesasAtuais,
                despesasAnteriores,
                categorias
            ),
        },
        categoriasDisponiveis: montarCategoriasDisponiveis(despesasGrafico, categorias),
    };
};

const obterAnaliseCategoria = async (usuarioId, categoriaId, query = {}) => {
    const periodo = resolverPeriodo(query);
    const categoria = await categoryRepository.buscarPorId(categoriaId, usuarioId);
    if (!categoria) throw new AppError('Categoria não encontrada', 404);

    const inicioBusca = new Date(Math.min(periodo.anterior.inicio, periodo.grafico.inicio));
    const despesas = (await buscarMovimentacoes(usuarioId, inicioBusca, periodo.fim)).filter(
        (tx) => !tx.ajuste && tx.tipo === 'DESPESA' && tx.categoriaId === categoriaId
    );

    const porMes = somarPor(despesas, 'mes');
    const serie = periodo.grafico.meses.map((mes) => ({ mes, valor: dinheiro(porMes[mes] ?? 0) }));
    const totalGrafico = periodo.grafico.meses.reduce((acc, mes) => acc + (porMes[mes] ?? 0), 0);
    const atual = somar(despesas.filter((tx) => dentro(periodo, tx.dia)));
    const anterior = somar(despesas.filter((tx) => dentro(periodo.anterior, tx.dia)));

    return {
        periodo: descreverPeriodo(periodo),
        categoria: mapCategoria(categoria),
        serie,
        total: dinheiro(totalGrafico),
        mediaMensal: dinheiro(totalGrafico / periodo.grafico.meses.length),
        atual: dinheiro(atual),
        anterior: dinheiro(anterior),
        variacaoPercentual: variacaoPercentual(atual, anterior),
    };
};

const listarTransacoesExportacao = async (usuarioId, query = {}) => {
    const periodo = resolverPeriodo(query);
    const where = mergeWhere(
        { usuarioId, data: { gte: periodo.inicio, lte: periodo.fim } },
        whereExcluiAjusteSaldoImportacao
    );

    const total = await prisma.transacao.count({ where });
    if (total > LIMITE_EXPORTACAO) {
        throw new AppError('Período grande demais para exportar. Escolha um intervalo menor.', 422);
    }

    const transacoes = await prisma.transacao.findMany({
        where,
        include: { categoria: true, tags: { include: { tag: true } } },
        // `id` desempata transações importadas com o mesmo timestamp (ordem estável).
        orderBy: [{ data: 'asc' }, { criadoEm: 'asc' }, { id: 'asc' }],
    });

    return {
        periodo: descreverPeriodo(periodo),
        total,
        transacoes: transacoes.map((tx) => ({
            id: tx.id,
            data: formatDateOnly(tx.data),
            descricao: tx.descricao,
            tipo: tx.tipo,
            valor: dinheiro(tx.valor),
            recurso: tx.recurso,
            recursoDestino: tx.recursoDestino ?? null,
            categoria: mapCategoria(tx.categoria),
            tags: (tx.tags ?? []).map((t) => t.tag?.nome).filter(Boolean),
        })),
    };
};

module.exports = {
    obterResumo,
    obterAnaliseCategoria,
    listarTransacoesExportacao,
    LIMITE_EXPORTACAO,
};
