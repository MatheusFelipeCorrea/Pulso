const prisma = require('../config/database');
const AppError = require('../utils/appError');
const budgetRepository = require('../repositories/budgetRepository');
const categoryRepository = require('../repositories/categoryRepository');
const notificationService = require('./notificationService');
const gamificacaoEventos = require('./gamification/eventosService');
const { mapOrcamento, calcularStatusCategoria } = require('../utils/budgetMapper');
const { calcularValorRollover } = require('../utils/budgetRolloverUtils');
const { obterRendaMensalPlanejada } = require('../utils/userFinanceUtils');
const {
    mesReferenciaFromQuery,
    mesReferenciaFromBody,
    mesReferenciaToQuery,
    mesReferenciaIso,
    mesAnterior,
    mesAtualString,
} = require('../utils/monthUtils');

const formatCurrency = (value) =>
    Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const listarOrcamentos = async (usuarioId, query) => {
    const mesReferencia = mesReferenciaFromQuery(query.mes);
    const orcamentos = await budgetRepository.buscarPorUsuarioEMes(usuarioId, mesReferencia);
    return orcamentos.map(mapOrcamento);
};

const obterStatusOrcamento = async (usuarioId, query) => {
    const mesReferencia = mesReferenciaFromQuery(query.mes);
    const [orcamentos, gastosMap, rendaMensalPlanejada, categoriasDespesa] = await Promise.all([
        budgetRepository.buscarPorUsuarioEMes(usuarioId, mesReferencia),
        budgetRepository.calcularGastosPorCategoria(usuarioId, mesReferencia),
        obterRendaMensalPlanejada(usuarioId),
        categoryRepository.listarPorUsuario(usuarioId, 'DESPESA'),
    ]);

    const categoriasComOrcamento = orcamentos.map((orcamento) => {
        const limiteValor = Number(orcamento.limiteValor);
        const gastoValor = gastosMap[orcamento.categoriaId] ?? 0;
        const percentualUsado = limiteValor > 0 ? (gastoValor / limiteValor) * 100 : 0;
        const restanteValor = limiteValor - gastoValor;

        return {
            categoriaId: orcamento.categoriaId,
            categoriaNome: orcamento.categoria.nome,
            categoriaIcone: orcamento.categoria.icone,
            categoriaCor: orcamento.categoria.cor,
            limiteValor,
            gastoValor,
            restanteValor,
            percentualUsado: Math.round(percentualUsado * 10) / 10,
            status: calcularStatusCategoria(percentualUsado),
            rolloverAtivo: orcamento.rolloverAtivo,
            valorRollover: Number(orcamento.valorRollover),
        };
    });

    categoriasComOrcamento.sort((a, b) => b.percentualUsado - a.percentualUsado);

    const orcamentoTotal = categoriasComOrcamento.reduce((sum, item) => sum + item.limiteValor, 0);
    const gastoTotal = categoriasComOrcamento.reduce((sum, item) => sum + item.gastoValor, 0);
    const restanteTotal = orcamentoTotal - gastoTotal;
    const percentualUsado =
        orcamentoTotal > 0 ? Math.round((gastoTotal / orcamentoTotal) * 1000) / 10 : 0;
    const orcamentoExcedeRenda =
        rendaMensalPlanejada > 0 && orcamentoTotal > rendaMensalPlanejada;

    const idsComOrcamento = new Set(orcamentos.map((item) => item.categoriaId));
    const categoriasSemOrcamento = categoriasDespesa
        .filter((categoria) => !idsComOrcamento.has(categoria.id))
        .map((categoria) => ({
            id: categoria.id,
            nome: categoria.nome,
            icone: categoria.icone,
            cor: categoria.cor,
        }));

    return {
        mesReferencia: mesReferenciaIso(mesReferencia),
        mesQuery: mesReferenciaToQuery(mesReferencia),
        rendaMensalPlanejada,
        resumo: {
            orcamentoTotal,
            gastoTotal,
            restanteTotal,
            percentualUsado,
            orcamentoExcedeRenda,
        },
        categorias: categoriasComOrcamento,
        categoriasSemOrcamento,
    };
};

const validarCategoriasDoUsuario = async (usuarioId, categoriaIds) => {
    const categorias = await prisma.categoria.findMany({
        where: {
            id: { in: categoriaIds },
            usuarioId,
            tipo: 'DESPESA',
        },
    });

    if (categorias.length !== categoriaIds.length) {
        throw new AppError('Categoria não pertence ao usuário ou não é de despesa', 403);
    }

    return categorias;
};

const salvarOrcamentos = async (usuarioId, body) => {
    const mesReferencia = mesReferenciaFromBody(body.mesReferencia);
    const limites = body.limites ?? [];

    if (limites.length === 0) {
        await budgetRepository.deletarForaDaLista(usuarioId, mesReferencia, []);
        return { mesReferencia: mesReferenciaIso(mesReferencia), orcamentos: [] };
    }

    const categoriaIds = limites.map((item) => item.categoriaId);
    await validarCategoriasDoUsuario(usuarioId, categoriaIds);

    const existentes = await budgetRepository.buscarPorUsuarioEMes(usuarioId, mesReferencia);
    const existentesMap = new Map(existentes.map((item) => [item.categoriaId, item]));

    const precisaRollover = limites.some(
        (item) => item.rolloverAtivo && !existentesMap.has(item.categoriaId)
    );

    let orcamentosAnterioresMap = new Map();
    let gastosAnterioresMap = {};
    if (precisaRollover) {
        const mesAnteriorRef = mesAnterior(mesReferencia);
        const [orcamentosAnteriores, gastos] = await Promise.all([
            budgetRepository.buscarPorUsuarioEMes(usuarioId, mesAnteriorRef),
            budgetRepository.calcularGastosPorCategoria(usuarioId, mesAnteriorRef),
        ]);
        orcamentosAnterioresMap = new Map(
            orcamentosAnteriores.map((item) => [item.categoriaId, item])
        );
        gastosAnterioresMap = gastos;
    }

    const registros = limites.map((item) => {
        const jaExiste = existentesMap.has(item.categoriaId);
        const rolloverAtivo = Boolean(item.rolloverAtivo);
        let limiteValor = item.limiteValor;
        let valorRollover = 0;

        if (!jaExiste && rolloverAtivo) {
            valorRollover = calcularValorRollover(
                orcamentosAnterioresMap.get(item.categoriaId),
                gastosAnterioresMap[item.categoriaId]
            );
            limiteValor += valorRollover;
        }

        return {
            usuarioId,
            categoriaId: item.categoriaId,
            mesReferencia,
            limiteValor,
            rolloverAtivo,
            valorRollover,
        };
    });

    // BUG-15b (PULSO-TASK-204): upserts e remoção eram feitos fora de transação; uma falha no
    // meio deixava o mês salvo pela metade.
    // for (const item of limites) { ... await budgetRepository.upsert({ ... }); ... }
    // await budgetRepository.deletarForaDaLista(usuarioId, mesReferencia, categoriaIds);
    const orcamentos = await prisma.$transaction(async (tx) => {
        const salvos = [];
        for (const registro of registros) {
            const orcamento = await budgetRepository.upsert(registro, tx);
            salvos.push(mapOrcamento(orcamento));
        }
        await budgetRepository.deletarForaDaLista(usuarioId, mesReferencia, categoriaIds, tx);
        return salvos;
    });
    await gamificacaoEventos.aposEvento(usuarioId, 'ORCAMENTO');

    return {
        mesReferencia: mesReferenciaIso(mesReferencia),
        orcamentos,
    };
};

/** Cria um único orçamento sem regravar os demais do mês (DEV-1-06). */
const adicionarOrcamento = async (usuarioId, { mesReferencia: mesBody, categoriaId, limiteValor }) => {
    const mesReferencia = mesReferenciaFromBody(mesBody);
    await validarCategoriasDoUsuario(usuarioId, [categoriaId]);
    let orcamento;
    try {
        orcamento = await budgetRepository.criar({ usuarioId, categoriaId, mesReferencia, limiteValor });
    } catch (error) {
        if (error?.code === 'P2002') throw new AppError('Essa categoria já tem orçamento neste mês', 409);
        throw error;
    }
    await gamificacaoEventos.aposEvento(usuarioId, 'ORCAMENTO');
    return mapOrcamento(orcamento);
};

const removerOrcamento = async (usuarioId, orcamentoId) => {
    const orcamento = await budgetRepository.buscarPorId(orcamentoId, usuarioId);
    if (!orcamento) {
        throw new AppError('Orçamento não encontrado', 404);
    }
    await budgetRepository.deletar(orcamentoId);
};

const copiarOrcamento = async (usuarioId, body) => {
    const mesOrigem = mesReferenciaFromBody(body.mesOrigem);
    const mesDestino = mesReferenciaFromBody(body.mesDestino);

    const totalDestino = await budgetRepository.contarPorUsuarioEMes(usuarioId, mesDestino);
    if (totalDestino > 0) {
        throw new AppError(
            'Mês de destino já possui orçamentos. Edite-os ou remova antes de copiar.',
            409
        );
    }

    const totalOrigem = await budgetRepository.contarPorUsuarioEMes(usuarioId, mesOrigem);
    if (totalOrigem === 0) {
        throw new AppError('Nenhum orçamento encontrado no mês de origem', 404);
    }

    const copiados = await budgetRepository.copiarParaMes(usuarioId, mesOrigem, mesDestino);
    await gamificacaoEventos.aposEvento(usuarioId, 'ORCAMENTO');

    return {
        mesDestino: mesReferenciaIso(mesDestino),
        orcamentos: copiados.map(mapOrcamento),
        quantidadeCopiada: copiados.length,
    };
};

const criarNotificacaoOrcamento = async ({
    usuarioId,
    tipo,
    categoriaNome,
    gastoValor,
    limiteValor,
    categoriaId,
    mesReferencia,
    percentual,
}) => {
    const mesIso = mesReferenciaIso(mesReferencia);
    const metadados = { categoriaId, mesReferencia: mesIso, percentual };

    const duplicada = await notificationService.verificarNotificacaoDuplicada(
        usuarioId,
        tipo,
        metadados
    );
    if (duplicada) return null;

    const titulo =
        tipo === 'ALERTA_ORCAMENTO'
            ? `Orçamento de ${categoriaNome} atingiu 80%`
            : `Orçamento de ${categoriaNome} estourou!`;

    // BUG-20 (PULSO-TASK-203): os dois tipos usavam a mesma mensagem.
    // const mensagem =
    //     tipo === 'ALERTA_ORCAMENTO'
    //         ? `Você gastou ${formatCurrency(gastoValor)} de ${formatCurrency(limiteValor)} planejados.`
    //         : `Você gastou ${formatCurrency(gastoValor)} de ${formatCurrency(limiteValor)} planejados.`;
    const mensagem =
        tipo === 'ALERTA_ORCAMENTO'
            ? `Você gastou ${formatCurrency(gastoValor)} de ${formatCurrency(limiteValor)} planejados. Restam ${formatCurrency(limiteValor - gastoValor)} no mês.`
            : `Você gastou ${formatCurrency(gastoValor)} e ultrapassou em ${formatCurrency(gastoValor - limiteValor)} o limite de ${formatCurrency(limiteValor)}.`;

    return notificationService.criarNotificacao(usuarioId, {
        tipo,
        titulo,
        mensagem,
        linkAcao: '/budget',
        metadados,
    });
};

const verificarLimitesUsuarioENotificar = async (usuarioId, mesReferencia = null) => {
    const mes = mesReferencia ?? mesReferenciaFromQuery(mesAtualString());
    const total = await budgetRepository.contarPorUsuarioEMes(usuarioId, mes);
    if (total === 0) {
        return { criadas: 0, skipped: true };
    }

    const status = await obterStatusOrcamento(usuarioId, { mes: mesReferenciaToQuery(mes) });
    let criadas = 0;

    for (const categoria of status.categorias) {
        // BUG-20 (PULSO-TASK-203): `percentualUsado` do status vem arredondado (79,96 → 80,0);
        // a fronteira do alerta usa o percentual exato.
        const percentualExato =
            categoria.limiteValor > 0 ? (categoria.gastoValor / categoria.limiteValor) * 100 : 0;
        // if (categoria.percentualUsado >= 100) {
        if (percentualExato >= 100) {
            const notif = await criarNotificacaoOrcamento({
                usuarioId,
                tipo: 'ORCAMENTO_ESTOURADO',
                categoriaNome: categoria.categoriaNome,
                gastoValor: categoria.gastoValor,
                limiteValor: categoria.limiteValor,
                categoriaId: categoria.categoriaId,
                mesReferencia: mes,
                percentual: Math.round(categoria.percentualUsado),
            });
            if (notif) criadas += 1;
        // } else if (categoria.percentualUsado >= 80) {
        } else if (percentualExato >= 80) {
            const notif = await criarNotificacaoOrcamento({
                usuarioId,
                tipo: 'ALERTA_ORCAMENTO',
                categoriaNome: categoria.categoriaNome,
                gastoValor: categoria.gastoValor,
                limiteValor: categoria.limiteValor,
                categoriaId: categoria.categoriaId,
                mesReferencia: mes,
                percentual: Math.round(categoria.percentualUsado),
            });
            if (notif) criadas += 1;
        }
    }

    return { criadas, skipped: false };
};

const verificarLimitesENotificar = async () => {
    const mesReferencia = mesReferenciaFromQuery(mesAtualString());
    const usuarioIds = await budgetRepository.buscarUsuariosComOrcamentoNoMes(mesReferencia);
    let criadas = 0;

    for (const usuarioId of usuarioIds) {
        const resultado = await verificarLimitesUsuarioENotificar(usuarioId, mesReferencia);
        criadas += resultado.criadas;
    }

    return { criadas, usuariosVerificados: usuarioIds.length };
};

module.exports = {
    listarOrcamentos,
    obterStatusOrcamento,
    salvarOrcamentos,
    adicionarOrcamento,
    removerOrcamento,
    copiarOrcamento,
    verificarLimitesENotificar,
    verificarLimitesUsuarioENotificar,
};
