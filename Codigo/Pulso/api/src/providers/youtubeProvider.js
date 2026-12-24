const env = require('../config/env');
const logger = require('../utils/logger');

/**
 * YouTube Data API v3 (search.list) para o Chatbot sugerir conteúdos só sob pedido (RN-179).
 * Sem chave, com erro ou sem cota, o chamador usa `linkDeBusca` (RF-050). A chave nunca vai para log.
 */

const URL_BUSCA = 'https://www.googleapis.com/youtube/v3/search';
const TIMEOUT_MS = 5000;
const CACHE_MS = 6 * 60 * 60 * 1000;
const MAX_CACHE = 200;

const cache = new Map();

const normalizarTema = (tema) => String(tema ?? '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 120);

const linkDeBusca = (tema) => `https://www.youtube.com/results?search_query=${encodeURIComponent(String(tema).trim().slice(0, 120))}`;

const estaConfigurado = () => Boolean(env.YOUTUBE_API_KEY);

const decodificarEntidades = (texto) =>
    String(texto ?? '')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');

const mapVideo = (item) => {
    const id = item?.id?.videoId;
    if (typeof id !== 'string' || !/^[\w-]{6,20}$/.test(id)) return null;
    const snippet = item.snippet ?? {};
    return {
        id,
        titulo: decodificarEntidades(snippet.title).slice(0, 120),
        canal: decodificarEntidades(snippet.channelTitle).slice(0, 80),
        miniatura: snippet.thumbnails?.medium?.url ?? snippet.thumbnails?.default?.url ?? null,
        url: `https://www.youtube.com/watch?v=${id}`,
    };
};

/**
 * @returns {Promise<Array<{id, titulo, canal, miniatura, url}> | null>} `null` quando não foi possível
 * consultar (sem chave, erro, cota ou timeout): o chamador cai para o link de busca.
 */
const buscarVideos = async (tema, { limite = 1 } = {}) => {
    const chaveTema = normalizarTema(tema);
    if (!chaveTema || !estaConfigurado()) return null;

    const chaveCache = `${chaveTema}|${limite}`;
    const emCache = cache.get(chaveCache);
    if (emCache && emCache.expiraEm > Date.now()) return emCache.videos;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        const params = new URLSearchParams({
            part: 'snippet',
            type: 'video',
            q: chaveTema,
            maxResults: String(Math.min(Math.max(limite, 1), 5)),
            safeSearch: 'strict',
            relevanceLanguage: 'pt',
            regionCode: 'BR',
        });
        const response = await fetch(`${URL_BUSCA}?${params}`, {
            headers: { 'x-goog-api-key': env.YOUTUBE_API_KEY },
            signal: controller.signal,
        });
        if (!response.ok) {
            logger.warn(`YouTube: busca indisponível (HTTP ${response.status})`);
            return null;
        }
        const payload = await response.json();
        const videos = (payload?.items ?? []).map(mapVideo).filter(Boolean).slice(0, limite);
        if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
        cache.set(chaveCache, { videos, expiraEm: Date.now() + CACHE_MS });
        return videos;
    } catch (error) {
        logger.warn(`YouTube: falha na busca (${error?.name === 'AbortError' ? 'tempo esgotado' : 'erro de rede'})`);
        return null;
    } finally {
        clearTimeout(timer);
    }
};

/** Só para testes. */
const _limparCache = () => cache.clear();

module.exports = { buscarVideos, linkDeBusca, estaConfigurado, _limparCache };
