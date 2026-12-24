/**
 * Regras puras das conquistas (PULSO-TASK-258): recebem dados já agregados e não tocam no banco.
 * Meses são `YYYY-MM` e dias `YYYY-MM-DD`, sempre em America/Sao_Paulo.
 */

const mesSeguinte = (mes) => {
    const [ano, m] = mes.split('-').map(Number);
    return m === 12 ? `${ano + 1}-01` : `${ano}-${String(m + 1).padStart(2, '0')}`;
};

const mesAnterior = (mes) => {
    const [ano, m] = mes.split('-').map(Number);
    return m === 1 ? `${ano - 1}-12` : `${ano}-${String(m - 1).padStart(2, '0')}`;
};

/** Meses de `inicio` até `fim`, inclusive; vazio se `inicio` for depois de `fim`. */
const intervaloMeses = (inicio, fim) => {
    const meses = [];
    for (let m = inicio; inicio && m <= fim; m = mesSeguinte(m)) meses.push(m);
    return meses;
};

const diasNoMes = (mes) => {
    const [ano, m] = mes.split('-').map(Number);
    return new Date(Date.UTC(ano, m, 0)).getUTCDate();
};

const diaSeguinte = (dia) => {
    const d = new Date(`${dia}T12:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
};

/** Comprimento de cada sequência de dias consecutivos, em ordem cronológica. */
const sequenciasDeDias = (dias) => {
    const ordenados = [...new Set(dias)].sort();
    const sequencias = [];
    let atual = 0;
    ordenados.forEach((dia, i) => {
        atual = i > 0 && diaSeguinte(ordenados[i - 1]) === dia ? atual + 1 : 1;
        if (atual === 1) sequencias.push(1);
        else sequencias[sequencias.length - 1] = atual;
    });
    return sequencias;
};

/** Maior sequência de meses consecutivos em que `ok(mes)` vale. */
const maiorSequenciaMeses = (meses, ok) => {
    let maior = 0;
    let atual = 0;
    for (const mes of meses) {
        atual = ok(mes) ? atual + 1 : 0;
        maior = Math.max(maior, atual);
    }
    return maior;
};

/** Meses completos entre duas datas `YYYY-MM-DD` (o dia do mês conta). */
const mesesEntre = (de, ate) => {
    const [a1, m1, d1] = de.split('-').map(Number);
    const [a2, m2, d2] = ate.split('-').map(Number);
    return (a2 - a1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
};

const RECURSOS_CARTEIRA = ['DINHEIRO', 'VA', 'VR', 'VT'];

const gastoEm = (mesDados, categoriaId) => mesDados?.porCategoria?.[categoriaId] ?? 0;

/**
 * Regras de um mês. `d` = dados mensais do usuário (ver `agregarMeses`), `m` = mês avaliado.
 * `incluiMesAtual` libera o mês corrente; as demais só valem para meses fechados.
 */
const REGRAS_MES = {
    POSITIVO: {
        ok: (d, m) => {
            const x = d.porMes.get(m);
            return Boolean(x) && x.receitas > 0 && x.receitas > x.despesas;
        },
    },
    ORCAMENTO_OK: {
        ok: (d, m) => {
            const orcamentos = d.orcamentos.get(m);
            if (!orcamentos?.size) return false;
            const x = d.porMes.get(m);
            return [...orcamentos].every(([categoriaId, limite]) => gastoEm(x, categoriaId) <= limite);
        },
    },
    APORTE: { ok: (d, m) => d.aportes.has(m) },
    DESAFIO: { ok: (d, m) => d.desafios.has(m) },
    POUPANCA_TAXA: {
        ok: (d, m, { taxa }) => {
            const x = d.porMes.get(m);
            return Boolean(x) && x.receitas > 0 && (x.receitas - x.despesas) / x.receitas >= taxa;
        },
    },
    SOBROU: {
        ok: (d, m, { limite }) => {
            const orcamentos = d.orcamentos.get(m);
            if (!orcamentos?.size) return false;
            const x = d.porMes.get(m);
            let total = 0;
            let gasto = 0;
            for (const [categoriaId, valor] of orcamentos) {
                total += valor;
                gasto += gastoEm(x, categoriaId);
            }
            return gasto > 0 && gasto <= total * limite;
        },
    },
    MAIS_LEVE: {
        ok: (d, m) => {
            const x = d.porMes.get(m);
            const anterior = d.porMes.get(mesAnterior(m));
            return Boolean(x && anterior) && x.despesas > 0 && x.despesas < anterior.despesas;
        },
    },
    SEM_FUROS: { ok: (d, m) => (d.diasAtivos.get(m) ?? 0) >= diasNoMes(m) },
    FREIO_DE_MAO: {
        ok: (d, m) => {
            const alertas = d.alertas.get(m);
            const orcamentos = d.orcamentos.get(m);
            if (!alertas?.size || !orcamentos?.size) return false;
            const x = d.porMes.get(m);
            return [...alertas].some(
                (categoriaId) => orcamentos.has(categoriaId) && gastoEm(x, categoriaId) < orcamentos.get(categoriaId)
            );
        },
    },
    CORTE_CERTEIRO: {
        ok: (d, m, { reducao, base }) => {
            const x = d.porMes.get(m);
            const anterior = d.porMes.get(mesAnterior(m));
            if (!x || !anterior || !(x.despesas > 0)) return false;
            return Object.entries(anterior.porCategoria).some(
                ([categoriaId, valor]) => valor >= base && gastoEm(x, categoriaId) <= valor * (1 - reducao)
            );
        },
    },
    CARTEIRA_COMPLETA: {
        incluiMesAtual: true,
        ok: (d, m) => {
            const recursos = d.porMes.get(m)?.recursos;
            return Boolean(recursos) && RECURSOS_CARTEIRA.every((r) => recursos.has(r));
        },
    },
};

/** Meses que uma regra pode olhar: do primeiro mês com dado até o último fechado (ou o atual). */
const mesesAvaliaveis = (d, regra) => {
    const fim = REGRAS_MES[regra]?.incluiMesAtual ? d.mesAtual : mesAnterior(d.mesAtual);
    return intervaloMeses(d.primeiroMes, fim);
};

/**
 * Agrega transações e afins por mês. Entradas já filtradas por usuário:
 * `transacoes` `{ tipo, recurso, valor, mes, categoriaId }`, `orcamentos` `{ mes, categoriaId, limite }`,
 * `aportes`/`desafios` = lista de meses, `diasAtivos` = lista de dias, `alertas` `{ mes, categoriaId }`.
 */
const agregarMeses = ({ mesAtual, transacoes = [], orcamentos = [], aportes = [], desafios = [], diasAtivos = [], alertas = [] }) => {
    const porMes = new Map();
    for (const t of transacoes) {
        if (t.tipo !== 'RECEITA' && t.tipo !== 'DESPESA') continue;
        if (!porMes.has(t.mes)) porMes.set(t.mes, { receitas: 0, despesas: 0, porCategoria: {}, recursos: new Set() });
        const x = porMes.get(t.mes);
        const valor = Number(t.valor) || 0;
        if (t.tipo === 'RECEITA') {
            x.receitas += valor;
        } else {
            x.despesas += valor;
            x.recursos.add(t.recurso);
            if (t.categoriaId) x.porCategoria[t.categoriaId] = (x.porCategoria[t.categoriaId] ?? 0) + valor;
        }
    }

    const porMesOrcamento = new Map();
    for (const o of orcamentos) {
        if (!porMesOrcamento.has(o.mes)) porMesOrcamento.set(o.mes, new Map());
        porMesOrcamento.get(o.mes).set(o.categoriaId, Number(o.limite) || 0);
    }

    const contagemDias = new Map();
    for (const dia of new Set(diasAtivos)) {
        const mes = dia.slice(0, 7);
        contagemDias.set(mes, (contagemDias.get(mes) ?? 0) + 1);
    }

    const porMesAlerta = new Map();
    for (const a of alertas) {
        if (!a.mes || !a.categoriaId) continue;
        if (!porMesAlerta.has(a.mes)) porMesAlerta.set(a.mes, new Set());
        porMesAlerta.get(a.mes).add(a.categoriaId);
    }

    const todos = [...porMes.keys(), ...porMesOrcamento.keys(), ...aportes, ...desafios, ...contagemDias.keys()];
    const primeiroMes = todos.length ? todos.sort()[0] : null;

    return {
        mesAtual,
        primeiroMes,
        porMes,
        orcamentos: porMesOrcamento,
        aportes: new Set(aportes),
        desafios: new Set(desafios),
        diasAtivos: contagemDias,
        alertas: porMesAlerta,
    };
};

const resultado = (atual, alvo) => ({
    atingido: atual >= alvo && alvo > 0,
    atual: Math.min(Math.max(0, atual), alvo),
    alvo,
});

/** `MES_ALGUM`: vale se algum mês avaliável cumpre a regra. */
const avaliarMesAlgum = (d, { regra, ...params }) => {
    const ok = mesesAvaliaveis(d, regra).some((m) => REGRAS_MES[regra].ok(d, m, params));
    return resultado(ok ? 1 : 0, 1);
};

/** `MESES_SEGUIDOS`: maior sequência de meses fechados que cumprem a regra. */
const avaliarMesesSeguidos = (d, { regra, min }) => {
    const meses = mesesAvaliaveis(d, regra);
    return resultado(
        maiorSequenciaMeses(meses, (m) => REGRAS_MES[regra].ok(d, m, {})),
        min
    );
};

/** `RECOMECO`: uma sequência ≥ `min` depois de já ter tido (e perdido) outra ≥ `min`. */
const avaliarRecomeco = (dias, { min }) => {
    const sequencias = sequenciasDeDias(dias);
    const primeira = sequencias.findIndex((s) => s >= min);
    if (primeira === -1 || primeira === sequencias.length - 1) return resultado(0, min);
    return resultado(Math.max(...sequencias.slice(primeira + 1)), min);
};

/** `RESERVA`: saldo na Poupança ≥ `meses` × despesa média dos últimos 3 meses fechados. */
const avaliarReserva = (d, saldoPoupanca, { meses }) => {
    const ultimos = [];
    for (let m = mesAnterior(d.mesAtual), i = 0; i < 3; m = mesAnterior(m), i += 1) {
        const x = d.porMes.get(m);
        if (x) ultimos.push(x.despesas);
    }
    const media = ultimos.length ? ultimos.reduce((a, b) => a + b, 0) / ultimos.length : 0;
    const alvo = Math.round(media * meses * 100) / 100;
    if (!(alvo > 0)) return { atingido: false, atual: 0, alvo: 0 };
    return resultado(Math.round(Math.max(0, saldoPoupanca) * 100) / 100, alvo);
};

/** `LIVRE`: meses desde a última dívida "eu devo" quitada, sem nenhuma em aberto. */
const avaliarLivre = (dividas, hoje, { meses }) => {
    if (!dividas.length || dividas.some((d) => !d.quitada)) return resultado(0, meses);
    const ultima = dividas.map((d) => d.dataQuitacao).filter(Boolean).sort().at(-1);
    if (!ultima) return resultado(0, meses);
    return resultado(mesesEntre(ultima, hoje), meses);
};

/** `ZEROU_DIVIDAS`: teve ao menos uma "eu devo" e nenhuma está em aberto. */
const avaliarZerouDividas = (dividas) => {
    if (!dividas.length) return resultado(0, 1);
    const quitadas = dividas.filter((d) => d.quitada).length;
    return resultado(quitadas, dividas.length);
};

/** `MARATONA`: maior sequência de dias com quiz concluído. */
const avaliarMaratona = (diasQuiz, { dias }) => resultado(Math.max(0, ...sequenciasDeDias(diasQuiz)), dias);

module.exports = {
    REGRAS_MES,
    mesSeguinte,
    mesAnterior,
    intervaloMeses,
    diasNoMes,
    sequenciasDeDias,
    maiorSequenciaMeses,
    mesesEntre,
    agregarMeses,
    resultado,
    avaliarMesAlgum,
    avaliarMesesSeguidos,
    avaliarRecomeco,
    avaliarReserva,
    avaliarLivre,
    avaliarZerouDividas,
    avaliarMaratona,
};
