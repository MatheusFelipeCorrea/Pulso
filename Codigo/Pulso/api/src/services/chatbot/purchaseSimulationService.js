const { baseDaProjecao } = require('../insights/insightAnalysis');

/**
 * Simulação de compra (RF-220): conta feita no servidor, a IA só redige o texto (RN-185).
 * Sobra mensal = média dos últimos 3 meses (RN-088); alerta de comprometimento acima de 30% da renda (RN-091).
 */

const LIMITE_COMPROMETIMENTO = 30;
const LIMITE_PARCELA_SOBRA = 0.7;
const MAX_PARCELAS = 120;
const MAX_JUROS_MENSAL = 30;
const MAX_VALOR = 10_000_000;

const round2 = (n) => Math.round(Number(n) * 100) / 100;

const parcelaDe = (valor, parcelas, jurosMensal) => {
    if (parcelas <= 1) return valor;
    if (!(jurosMensal > 0)) return valor / parcelas;
    const i = jurosMensal / 100;
    return (valor * i) / (1 - (1 + i) ** -parcelas);
};

/**
 * @param {{ valor: number, parcelas?: number, jurosMensal?: number }} compra
 * @param {{ sobraMensal: number, rendaMensal: number }} base
 */
const simularCompra = ({ valor, parcelas = 1, jurosMensal = 0 }, { sobraMensal, rendaMensal }) => {
    const parcela = parcelaDe(valor, parcelas, jurosMensal);
    const total = parcela * parcelas;
    const comprometimento = rendaMensal > 0 ? (parcela / rendaMensal) * 100 : null;
    const percentualDaSobra = sobraMensal > 0 ? (parcela / sobraMensal) * 100 : null;
    const mesesParaJuntar = sobraMensal > 0 ? Math.ceil(valor / sobraMensal) : null;

    let veredito;
    if (rendaMensal <= 0 && sobraMensal === 0) {
        veredito = 'SEM_BASE';
    } else if (sobraMensal <= 0 || parcela > sobraMensal) {
        veredito = 'NAO_CABE';
    } else if (parcela > LIMITE_PARCELA_SOBRA * sobraMensal || (comprometimento != null && comprometimento > LIMITE_COMPROMETIMENTO)) {
        veredito = 'APERTADO';
    } else {
        veredito = 'CABE';
    }

    return {
        valor: round2(valor),
        parcelas,
        jurosMensal,
        parcela: round2(parcela),
        total: round2(total),
        jurosTotal: round2(total - valor),
        sobraMensal: round2(sobraMensal),
        rendaMensal: round2(rendaMensal),
        comprometimento: comprometimento == null ? null : round2(comprometimento),
        percentualDaSobra: percentualDaSobra == null ? null : round2(percentualDaSobra),
        mesesParaJuntar,
        veredito,
    };
};

const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Texto determinístico da simulação (usado direto ou como base do que a IA reescreve). */
const textoDaSimulacao = (s) => {
    const compra = s.parcelas > 1 ? `${s.parcelas}x de ${brl(s.parcela)} (total ${brl(s.total)})` : `à vista por ${brl(s.valor)}`;
    if (s.veredito === 'SEM_BASE') {
        return `Para simular ${compra} eu preciso de pelo menos um mês de receitas e despesas registradas. Lance suas movimentações e pergunte de novo.`;
    }
    const sobra = s.sobraMensal > 0 ? `Sua sobra média é ${brl(s.sobraMensal)} por mês.` : 'Hoje você não tem sobra mensal (despesas iguais ou acima das receitas).';
    const veredito = {
        CABE: 'Cabe no seu orçamento.',
        APERTADO: 'Cabe, mas fica apertado.',
        NAO_CABE: 'Não cabe no seu orçamento atual.',
    }[s.veredito];
    const extra = s.mesesParaJuntar ? ` Guardando a sobra, você junta esse valor em cerca de ${s.mesesParaJuntar} ${s.mesesParaJuntar === 1 ? 'mês' : 'meses'}.` : '';
    return `${veredito} Compra ${compra}. ${sobra}${extra}`;
};

/** Valida o que veio da frase/IA antes de simular. Devolve `{ erro }` com a pergunta de volta. */
const validarCompra = ({ valor, parcelas, jurosMensal }) => {
    if (!(Number(valor) > 0) || Number(valor) > MAX_VALOR) return { erro: 'Qual é o valor da compra? Por exemplo: "posso comprar um celular de 3000 em 10x?"' };
    const p = parcelas == null ? 1 : Number(parcelas);
    if (!Number.isInteger(p) || p < 1 || p > MAX_PARCELAS) return { erro: `Em quantas parcelas? Use um número de 1 a ${MAX_PARCELAS}.` };
    const j = jurosMensal == null ? 0 : Number(jurosMensal);
    if (!Number.isFinite(j) || j < 0 || j > MAX_JUROS_MENSAL) return { erro: `Os juros mensais precisam ficar entre 0% e ${MAX_JUROS_MENSAL}%.` };
    return { compra: { valor: Number(valor), parcelas: p, jurosMensal: j } };
};

/** Sobra e renda de referência a partir do dossiê do usuário (média dos 3 meses anteriores). */
const baseDoContexto = (contexto) => {
    const base = baseDaProjecao(contexto);
    const renda = base.receitaMedia > 0 ? base.receitaMedia : Number(contexto.perfil?.rendaMensalPlanejada ?? 0);
    return { sobraMensal: round2(base.receitaMedia - base.despesaMedia), rendaMensal: round2(renda) };
};

module.exports = { simularCompra, textoDaSimulacao, validarCompra, baseDoContexto, parcelaDe, MAX_PARCELAS };
