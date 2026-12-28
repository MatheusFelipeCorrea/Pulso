const youtubeProvider = require('../../providers/youtubeProvider');
const { normalizar } = require('./quickAddParser');

/**
 * Conteúdos de educação financeira, SEMPRE sob pedido (RN-179, RF-050). A trava é determinística:
 * mesmo que a IA queira sugerir vídeos, só vale se a própria mensagem do usuário pediu.
 */

const MAX_TEMAS = 3;

// const PEDIDO_DE_CONTEUDO = [/\bvideos?\b/, /\bcursos?\b/, /\brecomend\w*/, ...]; // DEV-1-03: palavras soltas disparavam em frases comuns
const TIPO_DE_CONTEUDO = /\b(?:videos?|conteudos?|cursos?|material|materiais|canal|canais|livros?|podcasts?|aulas?|leituras?|youtube)\b/;
const VERBO_DE_PEDIDO = /\b(?:indi[cq]\w*|recomend\w*|sugir\w*|suger\w*|sugest\w*|procur\w*|busc\w*|traga|traz|envi\w*|tem|tens|ha|existe|quais|qual|quero|queria|gostaria|manda|mande|mostra|mostre|passa|passe|conhece|sabe|assistir|ver|ler|ouvir|estudar|aprender)\b/;
const PEDIDO_DIRETO = [
    /\b(?:quero|queria|gostaria de|preciso|como)\s+(?:aprender|estudar)\b/,
    /^\s*educacao financeira\b/,
    /\bdicas? de (?:financas|educacao)\b/,
];
const LANCAMENTO = /\b(?:gastei|paguei|comprei|recebi|ganhei|custou|assinei)\b/;
const TEM_VALOR = /r\$\s*\d|\b\d+(?:[.,]\d+)*\s*(?:reais|real|mil)\b/;

const TEMAS_PROIBIDOS = [
    /cripto|bitcoin|\bbtc\b|\bnft\b/,
    /\bbet(?:s)?\b|apostas?|cassino|jogo do tigrinho|tigrinho/,
    /day ?trade|alavancagem|forex|opcoes binarias/,
    /\bacoes? (?:da|do|de) [a-z0-9]+/,
    /dica quente|ficar rico|enriquecer rapido|renda extra garantida|dinheiro facil/,
    /emprestimo|consignado|cartao de credito (?:do|da) [a-z]+/,
];

const pediuConteudo = (mensagem) => {
    const norm = normalizar(mensagem);
    if (!norm.trim() || LANCAMENTO.test(norm) || TEM_VALOR.test(norm)) return false;
    if (PEDIDO_DIRETO.some((regex) => regex.test(norm))) return true;
    return TIPO_DE_CONTEUDO.test(norm) && (VERBO_DE_PEDIDO.test(norm) || /\beducacao financeira\b/.test(norm));
};

/** Tema citado no próprio pedido: "me indica um vídeo sobre orçamento" → "orçamento". */
const temasDoPedido = (mensagem) => {
    const texto = String(mensagem ?? '').trim();
    const achou = texto.match(/\b(?:sobre|a respeito de|aprender a|aprender|estudar)\s+([^?.!]{3,80})/i);
    if (!achou) return [];
    const tema = limparTema(achou[1]);
    if (!tema || /^educacao financeira\b/.test(normalizar(tema))) return [];
    return [tema];
};

const temaPermitido = (tema) => {
    const norm = normalizar(tema);
    return norm.length >= 3 && !TEMAS_PROIBIDOS.some((regex) => regex.test(norm));
};

/** Temas pelo perfil: maior categoria, orçamento estourado, metas, VA/VR e saldo negativo. */
const temasDoPerfil = (contexto) => {
    const temas = [];
    if (contexto.resumo.saldo < 0 || contexto.resumo.despesas > contexto.resumo.receitas) {
        temas.push('como sair do vermelho e organizar as finanças');
    }
    if ((contexto.orcamento ?? []).some((o) => o.percentualUsado >= 100)) {
        temas.push('como montar e cumprir um orçamento mensal');
    }
    const maior = contexto.categorias?.find((c) => c.atual > 0 && c.nome !== 'Sem categoria');
    if (maior) temas.push(`como economizar em ${maior.nome.toLowerCase()}`);
    if ((contexto.metas ?? []).length) temas.push('como alcançar metas financeiras');
    if (contexto.perfil?.usaVa || contexto.perfil?.usaVr) temas.push('como usar bem o vale-alimentação e o vale-refeição');
    temas.push('educação financeira para iniciantes');
    return temas;
};

const limparTema = (tema) => String(tema ?? '').replace(/https?:\/\/\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, 80);

/**
 * Devolve até 3 conteúdos. Vídeos pela API quando possível; para cada tema sem vídeo (ou sem chave),
 * um link de busca no YouTube.
 * @returns {Promise<{ videos: Array, links: Array<{tema, url}>, fonte: 'api'|'busca' }>}
 */
const sugerir = async (contexto, temasDaIa = []) => {
    const candidatos = [...(Array.isArray(temasDaIa) ? temasDaIa : []).map(limparTema), ...temasDoPerfil(contexto)]
        .filter(Boolean)
        .filter(temaPermitido);
    const temas = [...new Set(candidatos.map((t) => t.toLowerCase()))].slice(0, MAX_TEMAS);

    const videos = [];
    const links = [];
    for (const tema of temas) {
        const encontrados = ((await youtubeProvider.buscarVideos(tema, { limite: 3 })) ?? [])
            .filter((v) => !TEMAS_PROIBIDOS.some((regex) => regex.test(normalizar(`${v.titulo ?? ''} ${v.canal ?? ''}`))))
            .slice(0, 1);
        if (encontrados.length) videos.push(...encontrados.map((v) => ({ ...v, tema })));
        else links.push({ tema, url: youtubeProvider.linkDeBusca(tema) });
    }
    return { videos, links, fonte: videos.length ? 'api' : 'busca' };
};

module.exports = { pediuConteudo, temasDoPedido, temaPermitido, temasDoPerfil, sugerir, MAX_TEMAS };
