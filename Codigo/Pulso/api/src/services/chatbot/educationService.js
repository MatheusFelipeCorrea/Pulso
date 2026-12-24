const youtubeProvider = require('../../providers/youtubeProvider');
const { normalizar } = require('./quickAddParser');

/**
 * Conteúdos de educação financeira, SEMPRE sob pedido (RN-179, RF-050). A trava é determinística:
 * mesmo que a IA queira sugerir vídeos, só vale se a própria mensagem do usuário pediu.
 */

const MAX_TEMAS = 3;

const PEDIDO_DE_CONTEUDO = [
    /\bvideos?\b/,
    /\bconteudos?\b/,
    /\bcursos?\b/,
    /\baprender\b/,
    /\bestudar\b/,
    /\bindica(?:r|cao|coes)?\b/,
    /\brecomend\w*/,
    /\bmateriais?\b/,
    /\bcanais?\b/,
    /\beducacao financeira\b/,
    /\bdicas? de (?:financas|educacao)\b/,
    /\bsugest(?:ao|oes|ao de) de (?:leitura|conteudo|video)/,
    /\bliv(?:ro|ros)\b/,
    /\bpodcasts?\b/,
];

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
    return PEDIDO_DE_CONTEUDO.some((regex) => regex.test(norm));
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
        const encontrados = await youtubeProvider.buscarVideos(tema, { limite: 1 });
        if (encontrados?.length) videos.push(...encontrados.map((v) => ({ ...v, tema })));
        else links.push({ tema, url: youtubeProvider.linkDeBusca(tema) });
    }
    return { videos, links, fonte: videos.length ? 'api' : 'busca' };
};

module.exports = { pediuConteudo, temaPermitido, temasDoPerfil, sugerir, MAX_TEMAS };
