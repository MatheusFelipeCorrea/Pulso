const { formatDateOnly } = require('../../utils/dateTimezone');
const { calcSugestaoReservaEmergencia, MESES_RESERVA_EMERGENCIA_PADRAO } = require('../../utils/metaBalanceUtils');
const { deslocarMes } = require('./insightDates');

/**
 * Camada de análise de Insights (PULSO-FEAT-116/117): assinaturas, anomalias, previsão de
 * fechamento, impacto nas metas e candidatas a "Aplicar sugestão". Tudo puro e determinístico:
 * a IA só redige o texto (RN-185).
 */

const LIMITE_ANOMALIAS = 5;
const LIMITE_ASSINATURAS = 8;
const MIN_MESES_ASSINATURA = 3;
const TOLERANCIA_ASSINATURA = 0.1;
const MIN_GASTO_CATEGORIA = 50;
const MIN_GASTO_ATIPICO = 100;
const FATOR_GASTO_ATIPICO = 3;
const VARIACAO_PARA_ORCAMENTO = 15;
const MAX_SUGESTOES_ORCAMENTO = 3;
const MAX_SUGESTOES_LEMBRETE = 2;
// Acima disso a despesa fixa é aluguel, parcela etc., não uma assinatura para "revisar".
const VALOR_MAXIMO_ASSINATURA = 300;

const round2 = (n) => Math.round(Number(n) * 100) / 100;
const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const media = (valores) => (valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : 0);
const mediana = (valores) => {
    if (!valores.length) return 0;
    const ordenados = [...valores].sort((a, b) => a - b);
    const meio = Math.floor(ordenados.length / 2);
    return ordenados.length % 2 ? ordenados[meio] : (ordenados[meio - 1] + ordenados[meio]) / 2;
};
const desvioPadrao = (valores) => {
    if (valores.length < 2) return 0;
    const m = media(valores);
    return Math.sqrt(media(valores.map((v) => (v - m) ** 2)));
};

/** Descrição sem acento, números e pontuação ("Netflix 12/05" e "NETFLIX" viram a mesma coisa). */
const normalizarDescricao = (descricao) =>
    String(descricao ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

const slug = (texto) => normalizarDescricao(texto).replace(/\s/g, '-').slice(0, 50);

const diasNoMesDe = (ano, mes) => new Date(Date.UTC(ano, mes, 0)).getUTCDate();
const dataNoMes = (mesStr, dia) => {
    const [ano, mes] = mesStr.split('-').map(Number);
    return `${mesStr}-${String(Math.min(dia, diasNoMesDe(ano, mes))).padStart(2, '0')}`;
};

const despesasComData = (transacoes) =>
    transacoes
        .filter((tx) => tx.tipo === 'DESPESA')
        .map((tx) => ({ ...tx, valor: Number(tx.valor ?? 0), dia: formatDateOnly(tx.data) }));

/**
 * Despesas com a mesma descrição em 3+ meses seguidos (terminando no mês analisado ou no anterior,
 * quando a cobrança do mês corrente ainda não caiu) e valores dentro de ±10%.
 */
const detectarAssinaturas = (transacoes, { mes, hoje, mesAtual }) => {
    const grupos = new Map();
    for (const tx of despesasComData(transacoes)) {
        const chave = normalizarDescricao(tx.descricao);
        if (!chave || tx.valor <= 0) continue;
        const grupo = grupos.get(chave) ?? { nome: tx.descricao.trim(), porMes: new Map() };
        const doMes = tx.dia.slice(0, 7);
        const lista = grupo.porMes.get(doMes) ?? [];
        lista.push(tx);
        grupo.porMes.set(doMes, lista);
        if (tx.dia >= (grupo.ultimaDia ?? '')) {
            grupo.ultimaDia = tx.dia;
            grupo.nome = tx.descricao.trim();
        }
        grupos.set(chave, grupo);
    }

    const itens = [];
    for (const grupo of grupos.values()) {
        // Um a dois lançamentos por mês: mais que isso é compra frequente, não assinatura.
        if ((grupo.porMes.get(mes)?.length ?? 0) > 2) continue;
        const mesesValidos = [...grupo.porMes.entries()].filter(([, lista]) => lista.length <= 2);
        const porMesValido = new Map(mesesValidos);
        const fim = porMesValido.has(mes) ? mes : mesAtual ? deslocarMes(mes, -1) : mes;
        const sequencia = [];
        for (let m = fim; porMesValido.has(m); m = deslocarMes(m, -1)) sequencia.push(m);
        if (sequencia.length < MIN_MESES_ASSINATURA) continue;

        const lancamentos = sequencia.flatMap((m) => porMesValido.get(m));
        const valores = lancamentos.map((tx) => tx.valor);
        const base = mediana(valores);
        if (!valores.every((v) => Math.abs(v - base) <= base * TOLERANCIA_ASSINATURA)) continue;

        const valorMedio = round2(media(valores));
        const dias = lancamentos.map((tx) => Number(tx.dia.slice(8, 10)));
        const diaCobranca = Math.round(mediana(dias));
        const jaCobradaNoMes = porMesValido.has(mes);

        let proximaPrevista = null;
        if (mesAtual) {
            const diaHoje = Number(hoje.slice(8, 10));
            proximaPrevista = !jaCobradaNoMes && diaCobranca >= diaHoje
                ? dataNoMes(mes, diaCobranca)
                : dataNoMes(deslocarMes(mes, 1), diaCobranca);
        }

        itens.push({
            nome: grupo.nome.slice(0, 60),
            chave: slug(grupo.nome),
            valorMedio,
            meses: sequencia.length,
            diaCobranca,
            ultimaCobranca: grupo.ultimaDia,
            jaCobradaNoMes,
            valorNoMes: jaCobradaNoMes ? round2(porMesValido.get(mes).reduce((acc, tx) => acc + tx.valor, 0)) : 0,
            proximaPrevista,
            custoAnual: round2(valorMedio * 12),
        });
    }

    itens.sort((a, b) => b.valorMedio - a.valorMedio);
    const lista = itens.slice(0, LIMITE_ASSINATURAS);
    return { itens: lista, totalMensal: round2(lista.reduce((acc, i) => acc + i.valorMedio, 0)) };
};

const detectarAnomalias = (contexto, transacoes, assinaturas = { itens: [] }, categorias = []) => {
    const despesas = despesasComData(transacoes);
    const mesesAnteriores = contexto.serie.map((m) => m.mes).filter((m) => m < contexto.mes);
    const nomesAssinatura = new Set(assinaturas.itens.map((i) => i.chave));
    const anomalias = [];

    // 1) Categoria acima do padrão (média + 2 desvios dos meses anteriores)
    const totaisPorCategoria = {};
    for (const tx of despesas) {
        const categoria = tx.categoriaId ?? 'sem-categoria';
        const mesTx = tx.dia.slice(0, 7);
        totaisPorCategoria[categoria] ??= {};
        totaisPorCategoria[categoria][mesTx] = (totaisPorCategoria[categoria][mesTx] ?? 0) + tx.valor;
    }
    const nomePorId = {
        ...Object.fromEntries((categorias ?? []).map((c) => [c.id, c.nome])),
        ...Object.fromEntries(contexto.categorias.map((c) => [c.categoriaId ?? 'sem-categoria', c.nome])),
    };
    for (const [categoria, porMes] of Object.entries(totaisPorCategoria)) {
        const historico = mesesAnteriores.map((m) => porMes[m] ?? 0).filter((v) => v > 0);
        const atual = porMes[contexto.mes] ?? 0;
        if (historico.length < 3 || atual < MIN_GASTO_CATEGORIA) continue;
        const limite = media(historico) + 2 * desvioPadrao(historico);
        if (atual > limite) {
            anomalias.push({
                tipo: 'CATEGORIA_ACIMA',
                severidade: atual / Math.max(media(historico), 1),
                categoria: nomePorId[categoria] ?? 'Sem categoria',
                valor: round2(atual),
                referencia: round2(media(historico)),
                texto: `Possível exagero em ${nomePorId[categoria] ?? 'uma categoria'}: ${brl(atual)} neste mês contra uma média de ${brl(media(historico))}.`,
            });
        }
    }

    const doMes = despesas.filter((tx) => tx.dia.startsWith(contexto.mes));

    // 2) Possível duplicidade: mesma descrição, valor e recurso em até 2 dias
    const vistos = new Map();
    for (const tx of [...doMes].sort((a, b) => a.dia.localeCompare(b.dia))) {
        const descricao = normalizarDescricao(tx.descricao);
        if (!descricao || tx.valor < 5 || nomesAssinatura.has(slug(tx.descricao))) continue;
        const chave = `${descricao}|${tx.valor}|${tx.recurso}`;
        const anterior = vistos.get(chave);
        const diff = anterior ? (Date.parse(tx.dia) - Date.parse(anterior.dia)) / 86400000 : null;
        if (anterior && diff <= 2 && !anterior.reportado) {
            anterior.reportado = true;
            anomalias.push({
                tipo: 'POSSIVEL_DUPLICIDADE',
                severidade: 1.5,
                categoria: nomePorId[tx.categoriaId ?? 'sem-categoria'] ?? null,
                valor: round2(tx.valor),
                data: tx.dia,
                texto: `Possível lançamento em duplicidade: "${tx.descricao.trim()}" de ${brl(tx.valor)} apareceu duas vezes em até 2 dias.`,
            });
        } else if (!anterior || diff > 2) {
            vistos.set(chave, { dia: tx.dia, reportado: false });
        }
    }

    // 3) Gasto atípico: uma despesa com 3x o valor médio da categoria nos meses anteriores
    const historicoPorCategoria = {};
    for (const tx of despesas) {
        if (tx.dia.startsWith(contexto.mes)) continue;
        const categoria = tx.categoriaId ?? 'sem-categoria';
        (historicoPorCategoria[categoria] ??= []).push(tx.valor);
    }
    for (const tx of doMes) {
        const historico = historicoPorCategoria[tx.categoriaId ?? 'sem-categoria'] ?? [];
        if (historico.length < 5 || tx.valor < MIN_GASTO_ATIPICO) continue;
        const mediaCategoria = media(historico);
        if (tx.valor >= mediaCategoria * FATOR_GASTO_ATIPICO) {
            anomalias.push({
                tipo: 'GASTO_ATIPICO',
                severidade: tx.valor / Math.max(mediaCategoria, 1),
                categoria: nomePorId[tx.categoriaId ?? 'sem-categoria'] ?? null,
                valor: round2(tx.valor),
                data: tx.dia,
                texto: `Possível gasto fora do padrão: ${brl(tx.valor)}${tx.descricao ? ` em "${tx.descricao.trim()}"` : ''}, bem acima do valor médio de ${brl(mediaCategoria)} nessa categoria.`,
            });
        }
    }

    return anomalias
        .sort((a, b) => b.severidade - a.severidade)
        .slice(0, LIMITE_ANOMALIAS)
        .map(({ severidade, ...resto }) => resto);
};

const preverFechamento = (contexto, assinaturas = { itens: [] }) => {
    if (!contexto.mesAtual || !contexto.temDados || contexto.diasDecorridos < 1) return null;

    const diasRestantes = contexto.diasNoMes - contexto.diasDecorridos;
    const cobradas = assinaturas.itens.filter((i) => i.jaCobradaNoMes).reduce((acc, i) => acc + i.valorNoMes, 0);
    const pendentes = assinaturas.itens
        .filter((i) => !i.jaCobradaNoMes && i.proximaPrevista?.startsWith(contexto.mes))
        .reduce((acc, i) => acc + i.valorMedio, 0);

    const variavelAteHoje = Math.max(0, contexto.resumo.despesas - cobradas);
    const ritmoDiario = variavelAteHoje / contexto.diasDecorridos;
    const despesasPrevistas = contexto.resumo.despesas + ritmoDiario * diasRestantes + pendentes;

    const mesesAnteriores = contexto.serie.filter((m) => m.mes < contexto.mes && m.receitas > 0).slice(-3);
    const receitaMedia = media(mesesAnteriores.map((m) => m.receitas));
    const receitasPrevistas = Math.max(contexto.resumo.receitas, receitaMedia);

    return {
        diasRestantes,
        despesasAteHoje: round2(contexto.resumo.despesas),
        despesasPrevistas: round2(despesasPrevistas),
        receitasPrevistas: round2(receitasPrevistas),
        resultadoPrevisto: round2(receitasPrevistas - despesasPrevistas),
        saldoPrevistoFimMes: round2(
            contexto.saldoAcumulado + (receitasPrevistas - contexto.resumo.receitas) - (despesasPrevistas - contexto.resumo.despesas)
        ),
        assinaturasPendentes: round2(pendentes),
        confianca: contexto.diasDecorridos >= 15 ? 'alta' : contexto.diasDecorridos >= 7 ? 'media' : 'baixa',
    };
};

/**
 * `aportes`: [{ metaId, valor, data }] dos últimos 3 meses. Ritmo = média mensal dos aportes;
 * sem aportes, usa o valor mensal sugerido da meta.
 */
const calcularImpactoMetas = (contexto, aportes, economiaMensal) => {
    if (!(economiaMensal > 0)) return null;
    const metas = contexto.metas
        .filter((m) => m.valorAlvo - m.valorAtual > 0)
        .sort((a, b) => a.prazo.localeCompare(b.prazo))
        .slice(0, 3);
    if (!metas.length) return null;

    const itens = metas.map((meta) => {
        const restante = round2(meta.valorAlvo - meta.valorAtual);
        const aportado = aportes.filter((a) => a.metaId === meta.id).reduce((acc, a) => acc + Number(a.valor), 0);
        const ritmoAportes = aportado / 3;
        const ritmo = ritmoAportes > 0 ? ritmoAportes : meta.valorMensalSugerido > 0 ? meta.valorMensalSugerido : 0;
        const mesesNoRitmo = ritmo > 0 ? Math.ceil(restante / ritmo) : null;
        const mesesComEconomia = Math.ceil(restante / (ritmo + economiaMensal));
        return {
            metaId: meta.id,
            nome: meta.nome,
            restante,
            ritmoMensal: round2(ritmo),
            ritmoFonte: ritmoAportes > 0 ? 'aportes' : ritmo > 0 ? 'sugerido' : null,
            mesesNoRitmo,
            mesesComEconomia,
            mesesAntecipados: mesesNoRitmo != null ? Math.max(0, mesesNoRitmo - mesesComEconomia) : null,
        };
    });

    return { economiaMensal: round2(economiaMensal), metas: itens };
};

const arredondarParaCima = (valor, passo = 10) => Math.max(passo, Math.ceil(valor / passo) * passo);

/**
 * Candidatas a "Aplicar sugestão". A `chave` é estável no mês e os parâmetros saem só daqui:
 * a IA apenas escreve título e texto por chave.
 */
const montarSugestoesAcionaveis = (contexto, assinaturas, { sobraMedia = 0, hojeIso }) => {
    const sugestoes = [];
    const comOrcamento = new Set(contexto.orcamento.map((o) => o.categoriaId).filter(Boolean));

    const candidatasOrcamento = contexto.categorias
        .filter(
            (c) =>
                c.categoriaId &&
                !comOrcamento.has(c.categoriaId) &&
                c.variacaoMedia != null &&
                c.variacaoMedia >= VARIACAO_PARA_ORCAMENTO &&
                c.atual >= MIN_GASTO_CATEGORIA &&
                c.mediaAnteriores > 0
        )
        .sort((a, b) => b.atual - b.mediaAnteriores - (a.atual - a.mediaAnteriores))
        .slice(0, MAX_SUGESTOES_ORCAMENTO);

    for (const c of candidatasOrcamento) {
        const limite = arredondarParaCima(c.mediaAnteriores);
        const economia = round2(Math.max(0, c.atual - limite));
        sugestoes.push({
            chave: `ORCAMENTO:${c.categoriaId}`,
            tipo: 'ORCAMENTO',
            titulo: `Defina um limite para ${c.nome}`,
            texto: `${c.nome} está ${Math.round(c.variacaoMedia)}% acima da sua média. Um limite de ${brl(limite)} traz o gasto de volta ao normal${economia > 0 ? ` e libera cerca de ${brl(economia)} por mês` : ''}.`,
            economiaMensal: economia,
            acao: {
                tipo: 'ORCAMENTO',
                resumo: `Criar orçamento de ${brl(limite)} para ${c.nome} em ${contexto.mes}`,
                params: { categoriaId: c.categoriaId, categoriaNome: c.nome, limiteValor: limite },
            },
        });
    }

    const temReserva = contexto.metas.some((m) => normalizarDescricao(m.nome).includes('reserva'));
    const despesaMedia = media(contexto.serie.filter((m) => m.mes < contexto.mes && m.despesas > 0).slice(-3).map((m) => m.despesas));
    if (!temReserva && sobraMedia > 0 && despesaMedia > 0) {
        const valorAlvo = round2(calcSugestaoReservaEmergencia(despesaMedia, MESES_RESERVA_EMERGENCIA_PADRAO));
        sugestoes.push({
            chave: 'META:RESERVA',
            tipo: 'META',
            titulo: 'Crie sua reserva de emergência',
            texto: `Você costuma sobrar ${brl(sobraMedia)} por mês e ainda não tem uma reserva. Uma meta de ${brl(valorAlvo)} cobre ${MESES_RESERVA_EMERGENCIA_PADRAO} meses de gastos.`,
            economiaMensal: 0,
            acao: {
                tipo: 'META',
                resumo: `Criar a meta "Reserva de Emergência" de ${brl(valorAlvo)} com prazo de 12 meses`,
                params: { nome: 'Reserva de Emergência', valorAlvo, prazoMeses: 12 },
            },
        });
    }

    if (contexto.mesAtual) {
        const paraRevisar = assinaturas.itens
            .filter((a) => a.proximaPrevista && a.proximaPrevista > hojeIso && a.valorMedio >= 10 && a.valorMedio <= VALOR_MAXIMO_ASSINATURA)
            .slice(0, MAX_SUGESTOES_LEMBRETE);
        for (const a of paraRevisar) {
            sugestoes.push({
                chave: `LEMBRETE:${a.chave}`,
                tipo: 'LEMBRETE',
                titulo: `Revise a assinatura ${a.nome}`,
                texto: `${a.nome} custa ${brl(a.valorMedio)} por mês (${brl(a.custoAnual)} por ano). Um lembrete antes da próxima cobrança ajuda a decidir se ainda vale a pena.`,
                economiaMensal: 0,
                acao: {
                    tipo: 'LEMBRETE',
                    resumo: `Criar lembrete "Revisar ${a.nome}" para ${a.proximaPrevista.split('-').reverse().join('/')}`,
                    params: { titulo: `Revisar assinatura ${a.nome}`.slice(0, 120), dataVencimento: a.proximaPrevista, valor: a.valorMedio },
                },
            });
        }
    }

    return sugestoes;
};

module.exports = {
    normalizarDescricao,
    detectarAssinaturas,
    detectarAnomalias,
    preverFechamento,
    calcularImpactoMetas,
    montarSugestoesAcionaveis,
    slug,
};
