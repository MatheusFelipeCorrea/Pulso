const env = require('../../../src/config/env');
const youtubeProvider = require('../../../src/providers/youtubeProvider');

const respostaApi = (items) => ({ ok: true, status: 200, json: async () => ({ items }) });
const item = (id, title = 'Como economizar') => ({
    id: { videoId: id },
    snippet: { title, channelTitle: 'Canal &amp; Cia', thumbnails: { medium: { url: 'https://i.ytimg.com/vi/x/mq.jpg' } } },
});

describe('youtubeProvider (PULSO-TASK-273)', () => {
    const originalFetch = global.fetch;
    const chaveOriginal = env.YOUTUBE_API_KEY;
    let fetchMock;

    beforeEach(() => {
        youtubeProvider._limparCache();
        env.YOUTUBE_API_KEY = 'yt-segredo-123';
        fetchMock = jest.fn();
        global.fetch = fetchMock;
    });

    afterEach(() => {
        global.fetch = originalFetch;
        env.YOUTUBE_API_KEY = chaveOriginal;
    });

    it('sem chave não chama a rede e devolve null', async () => {
        env.YOUTUBE_API_KEY = '';
        expect(await youtubeProvider.buscarVideos('orçamento')).toBeNull();
        expect(fetchMock).not.toHaveBeenCalled();
        expect(youtubeProvider.estaConfigurado()).toBe(false);
    });

    it('busca com safeSearch estrito, português do Brasil e a chave no header', async () => {
        fetchMock.mockResolvedValueOnce(respostaApi([item('abcdef12345')]));

        const videos = await youtubeProvider.buscarVideos('Como Economizar', { limite: 1 });

        expect(videos).toEqual([
            {
                id: 'abcdef12345',
                titulo: 'Como economizar',
                canal: 'Canal & Cia',
                miniatura: 'https://i.ytimg.com/vi/x/mq.jpg',
                url: 'https://www.youtube.com/watch?v=abcdef12345',
            },
        ]);
        const [url, opcoes] = fetchMock.mock.calls[0];
        expect(url).toContain('safeSearch=strict');
        expect(url).toContain('relevanceLanguage=pt');
        expect(url).toContain('regionCode=BR');
        expect(url).toContain('type=video');
        expect(url).not.toContain('yt-segredo-123');
        expect(opcoes.headers['x-goog-api-key']).toBe('yt-segredo-123');
    });

    it('descarta itens sem id de vídeo válido', async () => {
        fetchMock.mockResolvedValueOnce(respostaApi([{ id: { channelId: 'x' }, snippet: {} }, item('id com espaco'), item('valido_123456')]));
        const videos = await youtubeProvider.buscarVideos('tema', { limite: 3 });
        expect(videos.map((v) => v.id)).toEqual(['valido_123456']);
    });

    it('guarda em cache por tema (sem repetir a chamada)', async () => {
        fetchMock.mockResolvedValue(respostaApi([item('abcdef12345')]));

        await youtubeProvider.buscarVideos('Orçamento');
        await youtubeProvider.buscarVideos('  orçamento  ');

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('erro de cota/HTTP devolve null e não guarda em cache', async () => {
        fetchMock.mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({}) });
        expect(await youtubeProvider.buscarVideos('metas')).toBeNull();

        fetchMock.mockResolvedValueOnce(respostaApi([item('abcdef12345')]));
        expect(await youtubeProvider.buscarVideos('metas')).toHaveLength(1);
    });

    it('falha de rede ou timeout devolve null sem expor a chave', async () => {
        fetchMock.mockRejectedValueOnce(new Error('boom yt-segredo-123'));
        expect(await youtubeProvider.buscarVideos('dívidas')).toBeNull();
    });

    it('monta o link de busca com o tema codificado', () => {
        expect(youtubeProvider.linkDeBusca('como sair do vermelho')).toBe(
            'https://www.youtube.com/results?search_query=como%20sair%20do%20vermelho'
        );
    });
});
