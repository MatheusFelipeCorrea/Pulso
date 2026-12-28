const { calcularSaudeFinanceira } = require('../dashboardService');
const { deslocarMes } = require('./insightDates');

/**
 * Cálculos determinísticos de Insights (PULSO-TASK-144/145/146): score, projeções, alertas e
 * os textos por regras usados quando a IA está indisponível (RN-182).
 */

const HORIZONTES = [3, 6, 12];
const CENARIOS = [
    { id: 'otimista', rotulo: 'Otimista', fatorReceita: 1.05, fatorDespesa: 0.9 },
    { id: 'atual', rotulo: 'Ritmo atual', fatorReceita: 1, fatorDespesa: 1 },
    { id: 'pessimista', rotulo: 'Pessimista', fatorReceita: 0.95, fatorDespesa: 1.1 },
];
const METAS_NO_SCORE = 4;
const DIAS_ALERTA_NEGATIVO = 90;

const round2 = (n) => Math.round(Number(n) * 100) / 100;
const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = (n) => `${Math.abs(Math.round(n))}%`;
// Variação com uma casa, igual aos Relatórios e ao Calendário.
const pctVariacao = (n) => `${Math.abs(Number(n)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

/** Mesma fórmula do Dashboard, para os dois mostrarem o mesmo número. */
const calcularScore = (contexto) =>
    calcularSaudeFinanceira({
        resumoMes: {
            receitas: { total: contexto.resumo.receitas },
            despesas: { total: contexto.resumo.despesas },
        },
        alertasOrcamento: contexto.orcamento,
        metasAtivas: contexto.metas.slice(0, METAS_NO_SCORE).map((m) => ({ progresso: m.percentual })),
    });

/**
 * Base da projeção: média dos 3 meses anteriores quando o alvo é o mês corrente (ainda incompleto);
 * senão, os 3 meses que terminam no alvo. Meses sem movimento ficam de fora.
 */
const baseDaProjecao = (contexto) => {
    const fim = contexto.mesAtual ? deslocarMes(contexto.mes, -1) : contexto.mes;
    const alvo = [deslocarMes(fim, -2), deslocarMes(fim, -1), fim];
    let meses = contexto.serie.filter((m) => alvo.includes(m.mes) && (m.receitas > 0 || m.despesas > 0));

    if (!meses.length && contexto.mesAtual) {
        const fator = contexto.diasNoMes / Math.max(contexto.diasDecorridos, 1);
        meses = [
            {
                mes: contexto.mes,
                receitas: contexto.resumo.receitas,
                despesas: round2(contexto.resumo.despesas * fator),
            },
        ];
    }

    const soma = (campo) => meses.reduce((acc, m) => acc + m[campo], 0);
    const qtd = Math.max(meses.length, 1);
    return {
        mesesConsiderados: meses.map((m) => m.mes),
        receitaMedia: round2(soma('receitas') / qtd),
        despesaMedia: round2(soma('despesas') / qtd),
    };
};

const calcularProjecoes = (contexto) => {
    const base = baseDaProjecao(contexto);
    const saldoInicial = contexto.saldoAcumulado;

    const cenarios = CENARIOS.map((c) => {
        const receitaMensal = round2(base.receitaMedia * c.fatorReceita);
        const despesaMensal = round2(base.despesaMedia * c.fatorDespesa);
        const saldoMensal = round2(receitaMensal - despesaMensal);
        return {
            id: c.id,
            rotulo: c.rotulo,
            receitaMensal,
            despesaMensal,
            saldoMensal,
            horizontes: HORIZONTES.map((meses) => ({ meses, saldo: round2(saldoInicial + saldoMensal * meses) })),
        };
    });

    const atual = cenarios.find((c) => c.id === 'atual');
    let diasAteNegativo = null;
    if (atual.saldoMensal < 0) {
        diasAteNegativo = saldoInicial <= 0 ? 0 : Math.floor((saldoInicial / Math.abs(atual.saldoMensal)) * 30);
    }

    return { saldoInicial, base, cenarios, diasAteNegativo };
};

/** Dia do mês em que o recurso (VA/VR) acaba no ritmo atual, ou null se dura o mês todo. */
const diaQueRecursoAcaba = (contexto, recurso) => {
    const gasto = contexto.recursos.gastoNoMes[recurso] ?? 0;
    const saldo = contexto.recursos.saldos[recurso] ?? 0;
    if (!contexto.mesAtual || gasto <= 0 || contexto.diasDecorridos >= contexto.diasNoMes) return null;
    const porDia = gasto / contexto.diasDecorridos;
    if (saldo <= 0) return contexto.diasDecorridos;
    const dia = contexto.diasDecorridos + Math.floor(saldo / porDia);
    return dia < contexto.diasNoMes ? dia : null;
};

const montarAlertas = (contexto, projecoes) => {
    const alertas = [];

    for (const item of contexto.orcamento) {
        if (item.percentualUsado >= 100) {
            alertas.push({
                tipo: 'ORCAMENTO_ESTOURADO',
                severidade: 'alta',
                texto: `O orçamento de ${item.categoria} passou do limite (${pct(item.percentualUsado)} usado).`,
            });
        } else if (item.percentualUsado >= 80) {
            alertas.push({
                tipo: 'ORCAMENTO_PERTO',
                severidade: 'media',
                texto: `O orçamento de ${item.categoria} já está em ${pct(item.percentualUsado)}.`,
            });
        }
    }

    for (const recurso of ['VA', 'VR']) {
        const dia = diaQueRecursoAcaba(contexto, recurso);
        if (dia != null) {
            alertas.push({
                tipo: 'BENEFICIO_ACABANDO',
                severidade: 'media',
                texto: `No ritmo atual, seu ${recurso} acaba por volta do dia ${dia}.`,
            });
        }
    }

    for (const meta of contexto.metas) {
        if (meta.vencida) {
            alertas.push({
                tipo: 'META_VENCIDA',
                severidade: 'alta',
                texto: `A meta "${meta.nome}" passou do prazo com ${pct(meta.percentual)} concluído.`,
            });
        } else if (meta.valorMensalSugerido > 0 && projecoes.base.receitaMedia - projecoes.base.despesaMedia < meta.valorMensalSugerido) {
            alertas.push({
                tipo: 'META_ATRASADA',
                severidade: 'media',
                texto: `Para concluir "${meta.nome}" no prazo você precisa guardar ${brl(meta.valorMensalSugerido)}/mês, acima da sua sobra média.`,
            });
        }
    }

    if (contexto.resumo.despesas > contexto.resumo.receitas && contexto.resumo.despesas > 0) {
        alertas.push({
            tipo: 'DESPESAS_MAIORES',
            severidade: 'alta',
            texto: `Neste mês as despesas (${brl(contexto.resumo.despesas)}) estão acima das receitas (${brl(contexto.resumo.receitas)}).`,
        });
    }

    if (projecoes.diasAteNegativo != null && projecoes.diasAteNegativo <= DIAS_ALERTA_NEGATIVO) {
        alertas.push({
            tipo: 'SALDO_NEGATIVO',
            severidade: 'alta',
            texto:
                projecoes.saldoInicial < 0
                    ? 'Seu saldo já está negativo no ritmo atual de gastos.'
                    : projecoes.saldoInicial === 0
                      ? 'Seu saldo está zerado e, no ritmo atual, fica negativo.'
                      : projecoes.diasAteNegativo === 0
                        ? 'No ritmo atual, seu saldo fica negativo em menos de um dia.'
                        : `No ritmo atual, seu saldo fica negativo em cerca de ${projecoes.diasAteNegativo} dias.`,
        });
    }

    const ordem = { alta: 0, media: 1 };
    return alertas.sort((a, b) => ordem[a.severidade] - ordem[b.severidade]);
};

const comentarioCategoriaPorRegras = (categoria) => {
    if (categoria.variacaoMedia == null) return 'Gasto novo em relação aos meses anteriores.';
    if (categoria.variacaoMedia >= 15) return `${pct(categoria.variacaoMedia)} acima da sua média dos últimos 3 meses.`;
    if (categoria.variacaoMedia <= -15) return `${pct(categoria.variacaoMedia)} abaixo da sua média dos últimos 3 meses.`;
    return 'Em linha com a sua média dos últimos 3 meses.';
};

const textosPorRegras = (contexto, { score, projecoes }) => {
    const { resumo } = contexto;
    const sugestoes = [];
    for (const categoria of contexto.categorias) {
        if (sugestoes.length >= 3) break;
        if (categoria.variacaoMedia != null && categoria.variacaoMedia >= 15 && categoria.atual > 0) {
            const excesso = round2(categoria.atual - categoria.mediaAnteriores);
            sugestoes.push({
                categoria: categoria.nome,
                titulo: `Segure ${categoria.nome}`,
                descricao: `Voltar à sua média em ${categoria.nome} libera cerca de ${brl(excesso)} por mês.`,
            });
        }
    }
    const recorrente = contexto.estabelecimentos.find((e) => e.vezes >= 4);
    if (recorrente && sugestoes.length < 4) {
        sugestoes.push({
            titulo: `Gastos frequentes em ${recorrente.nome}`,
            descricao: `Foram ${recorrente.vezes} compras (${brl(recorrente.total)} no mês). Diminuir a frequência pode ajudar.`,
        });
    }
    if (projecoes.cenarios[1].saldoMensal > 0 && contexto.metas.length === 0) {
        sugestoes.push({
            tema: 'meta',
            titulo: 'Dê um destino para a sobra',
            descricao: `Você tem sobrado em média ${brl(projecoes.cenarios[1].saldoMensal)} por mês. Que tal criar uma meta?`,
        });
    }

    const partes = [];
    if (resumo.variacaoDespesas != null) {
        partes.push(
            `As despesas ${resumo.variacaoDespesas >= 0 ? 'subiram' : 'caíram'} ${pctVariacao(resumo.variacaoDespesas)} em relação ao mês anterior.`
        );
    } else if (resumo.despesas > resumo.receitas) {
        partes.push('Os gastos passaram do que entrou neste mês.');
    } else {
        partes.push('Os gastos deste mês ainda cabem no que entrou.');
    }
    const maior = contexto.categorias[0];
    if (maior?.atual > 0) partes.push(`O maior peso foi ${maior.nome}.`);
    if (sugestoes[0]?.titulo) {
        const passo = sugestoes[0].titulo;
        partes.push(`O primeiro passo: ${passo.charAt(0).toLowerCase()}${passo.slice(1)}.`);
    }

    return {
        resumoMensal: partes.slice(0, 3).join(' '),
        comentarios: Object.fromEntries(contexto.categorias.map((c) => [c.nome, comentarioCategoriaPorRegras(c)])),
        sugestoes,
        scoreComentario: score.mensagem,
    };
};

const analisar = (contexto) => {
    const score = calcularScore(contexto);
    const projecoes = calcularProjecoes(contexto);
    const alertas = montarAlertas(contexto, projecoes);
    return { score, projecoes, alertas };
};

module.exports = {
    analisar,
    calcularScore,
    calcularProjecoes,
    baseDaProjecao,
    montarAlertas,
    diaQueRecursoAcaba,
    textosPorRegras,
    comentarioCategoriaPorRegras,
    CENARIOS,
    HORIZONTES,
};
