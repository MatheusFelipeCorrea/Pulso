const { addDaysToDateOnly } = require('./chatDates');

/**
 * Parser local de lançamentos por frase (modo limitado e apoio à IA). Entende frases como
 * "gastei 45 no almoço", "recebi 1500 de salário" e "paguei 32,90 de uber no VR, 20 no café".
 * Função pura: nunca consulta banco. Até 5 itens por mensagem (RF-218).
 */

const MAX_ITENS = 5;

const normalizar = (texto) =>
    String(texto ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

const VERBOS_DESPESA = /\b(gastei|paguei|comprei|gasto|despesa|saiu|custou|pago|torrei|investi)\b/;
const VERBOS_RECEITA = /\b(recebi|ganhei|entrou|caiu|recebimento|receita|salario|vendi|rendeu)\b/;

const VALOR = /(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?!\d)/;

const PALAVRAS_DE_LIGACAO = new Set(['no', 'na', 'nos', 'nas', 'de', 'do', 'da', 'dos', 'das', 'em', 'com', 'pra', 'para', 'o', 'a', 'um', 'uma', 'por', 'foi', 'era']);

/** "1.500,50" → 1500.5 · "32,90" → 32.9 · "45" → 45 · "1.500" → 1500. */
const lerValor = (texto) => {
    let limpo = texto;
    if (limpo.includes(',')) {
        limpo = limpo.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
        limpo = limpo.replace(/\./g, '');
    }
    const numero = Number(limpo);
    return Number.isFinite(numero) ? Math.round(numero * 100) / 100 : null;
};

const detectarRecurso = (norm) => {
    if (/\bvale[- ]?refei|\bvr\b/.test(norm)) return 'VR';
    if (/\bvale[- ]?alimenta|\bva\b/.test(norm)) return 'VA';
    if (/\bvale[- ]?transporte|\bvt\b/.test(norm)) return 'VT';
    if (/poupanca/.test(norm)) return 'POUPANCA';
    return 'DINHEIRO';
};

const detectarData = (norm, hoje) => {
    if (/\banteontem\b/.test(norm)) return addDaysToDateOnly(hoje, -2);
    if (/\bontem\b/.test(norm)) return addDaysToDateOnly(hoje, -1);
    const dia = norm.match(/\bdia (\d{1,2})\b/);
    if (dia) {
        const numero = Number(dia[1]);
        if (numero >= 1 && numero <= 31) {
            const [ano, mes, diaHoje] = hoje.split('-').map(Number);
            let alvo = { ano, mes };
            if (numero > diaHoje) alvo = mes === 1 ? { ano: ano - 1, mes: 12 } : { ano, mes: mes - 1 };
            const ultimoDia = new Date(Date.UTC(alvo.ano, alvo.mes, 0)).getUTCDate();
            return `${alvo.ano}-${String(alvo.mes).padStart(2, '0')}-${String(Math.min(numero, ultimoDia)).padStart(2, '0')}`;
        }
    }
    return hoje;
};

const limparDescricao = (original) => {
    let texto = original
        .replace(/r\$\s*/gi, ' ')
        .replace(new RegExp(VALOR.source, 'i'), ' ')
        .replace(/\b(reais|real|conto|contos)\b/gi, ' ');
    texto = texto
        .replace(VERBOS_DESPESA, ' ')
        .replace(VERBOS_RECEITA, ' ')
        .replace(/\b(hoje|ontem|anteontem)\b/gi, ' ')
        .replace(/\bdia \d{1,2}\b/gi, ' ')
        .replace(/\b(no|na|com|em|pelo|pela)\s+(vale[- ]?refei[cç][aã]o|vale[- ]?alimenta[cç][aã]o|vale[- ]?transporte|vr|va|vt|poupan[cç]a)\b/gi, ' ')
        .replace(/\b(vale[- ]?refei[cç][aã]o|vale[- ]?alimenta[cç][aã]o|vale[- ]?transporte)\b/gi, ' ');
    const palavras = texto
        .split(/\s+/)
        .map((p) => p.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
        .filter(Boolean);
    while (palavras.length && PALAVRAS_DE_LIGACAO.has(normalizar(palavras[0]))) palavras.shift();
    while (palavras.length && PALAVRAS_DE_LIGACAO.has(normalizar(palavras[palavras.length - 1]))) palavras.pop();
    const descricao = palavras.join(' ').slice(0, 100);
    return descricao ? descricao.charAt(0).toUpperCase() + descricao.slice(1) : '';
};

/** Divide em trechos por ";", " e " e vírgula (menos a vírgula decimal: "32,90"). */
const dividirEmTrechos = (texto) =>
    texto
        .split(/\s*;\s*|,(?!\d)\s*|\s+e\s+/i)
        .map((t) => t.trim())
        .filter(Boolean);

/**
 * @returns {{ itens: Array<{tipo, valor, descricao, data, recurso}>, ignorados: number }}
 * `itens` vazio = a frase não parece um lançamento.
 */
const interpretarLancamentos = (mensagem, { hoje }) => {
    const texto = String(mensagem ?? '').trim();
    const norm = normalizar(texto);
    if (!texto || texto.includes('?')) return { itens: [], ignorados: 0 };
    if (!VERBOS_DESPESA.test(norm) && !VERBOS_RECEITA.test(norm)) return { itens: [], ignorados: 0 };

    const dataGeral = detectarData(norm, hoje);
    const recursoGeral = detectarRecurso(norm);
    const brutos = [];
    let tipoAnterior = null;

    for (const trecho of dividirEmTrechos(texto)) {
        const normTrecho = normalizar(trecho);
        const achou = trecho.match(new RegExp(VALOR.source, 'i'));
        if (!achou) {
            // Sem valor: continuação da descrição do item anterior ("pizza e bebida").
            if (brutos.length) brutos[brutos.length - 1].extra.push(trecho);
            continue;
        }
        const valor = lerValor(achou[1]);
        if (!valor || valor <= 0) continue;

        let tipo = null;
        if (VERBOS_RECEITA.test(normTrecho)) tipo = 'RECEITA';
        else if (VERBOS_DESPESA.test(normTrecho)) tipo = 'DESPESA';
        tipo = tipo ?? tipoAnterior ?? (VERBOS_RECEITA.test(norm) && !VERBOS_DESPESA.test(norm) ? 'RECEITA' : 'DESPESA');
        tipoAnterior = tipo;

        const recursoDoTrecho = detectarRecurso(normTrecho);
        brutos.push({
            tipo,
            valor,
            trecho,
            extra: [],
            recurso: recursoDoTrecho !== 'DINHEIRO' ? recursoDoTrecho : recursoGeral,
            data: /\b(ontem|anteontem|dia \d{1,2})\b/.test(normTrecho) ? detectarData(normTrecho, hoje) : dataGeral,
        });
    }

    const itens = brutos.slice(0, MAX_ITENS).map((b) => {
        const descricao = limparDescricao([b.trecho, ...b.extra].join(' e '));
        return {
            tipo: b.tipo,
            valor: b.valor,
            descricao: descricao || (b.tipo === 'RECEITA' ? 'Receita' : 'Despesa'),
            data: b.data,
            recurso: b.recurso,
        };
    });

    return { itens, ignorados: Math.max(0, brutos.length - MAX_ITENS) };
};

/** Simulação de compra: "posso comprar um celular de 3000 em 10x com juros de 2%?" */
const interpretarSimulacao = (mensagem) => {
    const norm = normalizar(mensagem);
    const pareceSimulacao =
        /\b(posso|consigo|cabe|cabe no bolso|vale a pena|simul\w*|simule)\b/.test(norm) &&
        /\b(compra\w*|parcel\w*|financ\w*|comprar|pagar)\b/.test(norm);
    if (!pareceSimulacao) return null;

    let resto = String(mensagem);
    let jurosMensal = 0;
    const juros = resto.match(/(\d+(?:[.,]\d+)?)\s*%/);
    if (juros) {
        jurosMensal = Number(juros[1].replace(',', '.'));
        resto = resto.replace(juros[0], ' ');
    }
    let parcelas = 1;
    const parcelado = resto.match(/(\d{1,3})\s*(?:x\b|vezes|parcelas?)/i);
    if (parcelado) {
        parcelas = Number(parcelado[1]);
        resto = resto.replace(parcelado[0], ' ');
    }
    const achou = resto.match(new RegExp(VALOR.source, 'i'));
    const valor = achou ? lerValor(achou[1]) : null;
    return { valor, parcelas, jurosMensal };
};

module.exports = { interpretarLancamentos, interpretarSimulacao, lerValor, normalizar, MAX_ITENS };
