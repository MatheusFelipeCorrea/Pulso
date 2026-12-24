const AppError = require('../utils/appError');
const { mesAtualString } = require('../utils/monthUtils');
const { monthRangeInTimezone, formatDateOnly, todayInTimezone } = require('../utils/dateTimezone');

const MESES_POR_PERIODO = { mes: 1, '3m': 3, '6m': 6, '12m': 12, ano: 12 };
const MESES_GRAFICO_PERIODO_MES = 6;

const NOMES_MESES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** Soma `n` meses (pode ser negativo) a um mês `YYYY-MM`. */
const somarMeses = (mes, n) => {
    const [ano, m] = mes.split('-').map(Number);
    const total = ano * 12 + (m - 1) + n;
    const indiceMes = ((total % 12) + 12) % 12;
    return `${Math.floor(total / 12)}-${String(indiceMes + 1).padStart(2, '0')}`;
};

/** Lista de `quantidade` meses terminando em `ultimoMes` (inclusive), em ordem crescente. */
const mesesAte = (ultimoMes, quantidade) =>
    Array.from({ length: quantidade }, (_, i) => somarMeses(ultimoMes, i - (quantidade - 1)));

const rotuloMes = (mes) => {
    const [ano, m] = mes.split('-').map(Number);
    return `${NOMES_MESES[m - 1]}/${ano}`;
};

const rotuloMesCurto = (mes) => {
    const [ano, m] = mes.split('-').map(Number);
    return `${NOMES_MESES[m - 1].slice(0, 3)}/${ano}`;
};

const rotuloJanela = (tipo, meses) => {
    if (meses.length === 1) return rotuloMes(meses[0]);
    if (tipo === 'ano') return meses[0].slice(0, 4);
    return `${rotuloMesCurto(meses[0])} a ${rotuloMesCurto(meses[meses.length - 1])}`;
};

/** Limites (Date) e datas civis (YYYY-MM-DD) de uma lista contínua de meses, no fuso do app. */
const intervaloDosMeses = (meses) => {
    const [anoIni, mesIni] = meses[0].split('-').map(Number);
    const [anoFim, mesFim] = meses[meses.length - 1].split('-').map(Number);
    const { inicio } = monthRangeInTimezone(anoIni, mesIni);
    const { fim } = monthRangeInTimezone(anoFim, mesFim);
    return { inicio, fim, inicioData: formatDateOnly(inicio), fimData: formatDateOnly(fim) };
};

const montarJanela = (tipo, meses) => ({
    meses,
    rotulo: rotuloJanela(tipo, meses),
    ...intervaloDosMeses(meses),
});

/**
 * Resolve a janela do relatório a partir da query (`periodo`, `mes`, `ano`).
 * - `mes`/`3m`/`6m`/`12m`: janela terminando em `mes` (padrão: mês atual em São Paulo).
 * - `ano`: janeiro a dezembro de `ano` (padrão: ano atual).
 * `anterior` é a janela de mesmo tamanho imediatamente antes; `grafico` é a janela das séries
 * mensais (6 meses até o mês escolhido quando `periodo=mes`; senão, o próprio período).
 */
const resolverPeriodo = ({ periodo = 'mes', mes, ano } = {}) => {
    const quantidade = MESES_POR_PERIODO[periodo];
    if (!quantidade) throw new AppError('Período inválido. Use mes, 3m, 6m, 12m ou ano', 400);

    const ultimoMes = periodo === 'ano'
        ? `${ano || mesAtualString().slice(0, 4)}-12`
        : mes || mesAtualString();

    const meses = mesesAte(ultimoMes, quantidade);
    const mesesAnteriores = mesesAte(somarMeses(meses[0], -1), quantidade);
    const mesesGrafico = periodo === 'mes' ? mesesAte(ultimoMes, MESES_GRAFICO_PERIODO_MES) : meses;

    return {
        tipo: periodo,
        ...montarJanela(periodo, meses),
        anterior: montarJanela(periodo, mesesAnteriores),
        grafico: montarJanela(periodo, mesesGrafico),
    };
};

/**
 * Dias usados na média diária: o período inteiro quando já passou; até hoje quando o inclui.
 * Período futuro conta o período inteiro (não há gastos, a média fica 0).
 */
const diasConsiderados = (janela, hoje = todayInTimezone()) => {
    const fimEfetivo = hoje >= janela.inicioData && hoje <= janela.fimData ? hoje : janela.fimData;
    const diff = Date.parse(`${fimEfetivo}T00:00:00Z`) - Date.parse(`${janela.inicioData}T00:00:00Z`);
    return Math.max(1, Math.round(diff / 86400000) + 1);
};

module.exports = {
    resolverPeriodo,
    diasConsiderados,
    somarMeses,
    mesesAte,
    rotuloMes,
};
