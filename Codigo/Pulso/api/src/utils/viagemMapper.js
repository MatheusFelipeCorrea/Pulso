const { calcProgressoMeta } = require('./metaBalanceUtils');

const roundMoney = (value) => Math.round(Number(value) * 100) / 100;

const calcTotalDespesas = (despesas = []) =>
    roundMoney(
        despesas.reduce((acc, item) => acc + Number(item.valorEstimado ?? 0), 0)
    );

const mapMetaResumo = (meta) => {
    if (!meta) return null;
    const progresso = calcProgressoMeta(meta);
    return {
        id: meta.id,
        nome: meta.nome,
        valorAlvo: progresso.valorAlvo.toFixed(2),
        valorAtual: progresso.valorAtual.toFixed(2),
        percentual: progresso.percentual.toFixed(1),
        status: meta.status,
    };
};

const resolverMoedaValor = (despesa) =>
    String(despesa?.moedaValor ?? 'BRL').toUpperCase() || 'BRL';

/** Cotação (R$ por 1 unidade) de `codigo`; `null` quando indisponível. */
const resolverBid = (rates, codigo) => {
    if (codigo === 'BRL') return 1;
    const raw = rates?.[codigo];
    const bid = Number(raw && typeof raw === 'object' ? raw.bid : raw);
    return Number.isFinite(bid) && bid > 0 ? bid : null;
};

/**
 * PULSO-TASK-215 (PRD-11): converte o valor da pretensão (na `moedaValor` do registro)
 * para BRL e para a moeda da viagem. Retorna `null` no que depender de cotação ausente.
 */
const converterDespesa = (despesa, moedaViagem, rates) => {
    const valor = Number(despesa.valorEstimado ?? 0);
    const moedaValor = resolverMoedaValor(despesa);
    const moedaDestino = String(moedaViagem ?? 'BRL').toUpperCase();

    const bidOrigem = resolverBid(rates, moedaValor);
    const valorBrl = bidOrigem === null ? null : valor * bidOrigem;

    let valorMoeda = null;
    if (moedaValor === moedaDestino) {
        valorMoeda = valor;
    } else if (valorBrl !== null) {
        const bidDestino = resolverBid(rates, moedaDestino);
        if (bidDestino !== null) valorMoeda = valorBrl / bidDestino;
    }

    return { moedaValor, valorBrl, valorMoeda };
};

const toMoneyOrNull = (value) => (value === null ? null : roundMoney(value).toFixed(2));

const mapDespesa = (despesa, moedaViagem = null, rates = null) => {
    const { moedaValor, valorBrl, valorMoeda } = converterDespesa(despesa, moedaViagem ?? 'BRL', rates);
    return {
        id: despesa.id,
        categoria: despesa.categoria,
        descricao: despesa.descricao,
        valorEstimado: Number(despesa.valorEstimado).toFixed(2),
        moedaValor,
        valorBrl: toMoneyOrNull(valorBrl),
        valorMoeda: moedaViagem ? toMoneyOrNull(valorMoeda) : null,
        criadoEm: despesa.criadoEm?.toISOString?.() ?? despesa.criadoEm,
    };
};

/**
 * Totais da viagem em BRL e na moeda local somando cada pretensão conforme sua `moedaValor`.
 * `rates` = mapa código → cotação (objeto com `bid` ou número). Quando `rates` é `null`
 * (cotação não consultada), só a falta do total em BRL marca `cotacaoIndisponivel`.
 */
const calcTotaisViagem = (despesas = [], moedaViagem = 'BRL', rates = null) => {
    let totalBrl = 0;
    let totalMoeda = 0;
    let brlCompleto = true;
    let moedaCompleta = true;

    for (const despesa of despesas) {
        const { valorBrl, valorMoeda } = converterDespesa(despesa, moedaViagem, rates);
        if (valorBrl === null) brlCompleto = false;
        else totalBrl += valorBrl;
        if (valorMoeda === null) moedaCompleta = false;
        else totalMoeda += valorMoeda;
    }

    const consultouCotacao = rates !== null && rates !== undefined;
    return {
        totalBrl: roundMoney(totalBrl),
        totalMoeda: moedaCompleta ? roundMoney(totalMoeda) : null,
        cotacaoIndisponivel: !brlCompleto || (consultouCotacao && !moedaCompleta),
    };
};

const mapChecklistItem = (item) => ({
    id: item.id,
    texto: item.texto,
    concluido: Boolean(item.concluido),
});

const mapObservacao = (observacao) => ({
    id: observacao.id,
    titulo: observacao.titulo,
    conteudo: observacao.conteudo,
    tipo: observacao.tipo ?? 'GERAL',
    linkUrl: observacao.linkUrl,
    checklist: Array.isArray(observacao.checklist)
        ? observacao.checklist.map(mapChecklistItem)
        : [],
    criadoEm: observacao.criadoEm?.toISOString?.() ?? observacao.criadoEm,
    atualizadoEm: observacao.atualizadoEm?.toISOString?.() ?? observacao.atualizadoEm,
});

const mapViagem = (viagem, { rates = null } = {}) => {
    const despesas = (viagem.despesas ?? []).map((despesa) =>
        mapDespesa(despesa, viagem.moeda, rates)
    );
    const observacoes = (viagem.observacoes ?? []).map(mapObservacao);
    // PULSO-TASK-215 (PRD-11): soma por `moedaValor` (antes somava `valorEstimado` assumindo BRL).
    // const totalBrl = calcTotalDespesas(viagem.despesas);
    const { totalBrl, totalMoeda, cotacaoIndisponivel } = calcTotaisViagem(
        viagem.despesas ?? [],
        viagem.moeda,
        rates
    );

    return {
        id: viagem.id,
        destino: viagem.destino,
        destinoMeta: viagem.destinoMeta ?? null,
        moeda: viagem.moeda,
        dataPrevista: viagem.dataPrevista?.toISOString?.() ?? viagem.dataPrevista,
        metaId: viagem.metaId,
        meta: mapMetaResumo(viagem.meta),
        despesas,
        observacoes,
        totalBrl: totalBrl.toFixed(2),
        totalMoeda: totalMoeda === null ? null : totalMoeda.toFixed(2),
        cotacaoIndisponivel,
        quantidadeDespesas: despesas.length,
        quantidadeObservacoes: observacoes.length,
        criadoEm: viagem.criadoEm?.toISOString?.() ?? viagem.criadoEm,
        atualizadoEm: viagem.atualizadoEm?.toISOString?.() ?? viagem.atualizadoEm,
    };
};

module.exports = {
    mapViagem,
    mapDespesa,
    mapObservacao,
    calcTotalDespesas,
    calcTotaisViagem,
    converterDespesa,
};
