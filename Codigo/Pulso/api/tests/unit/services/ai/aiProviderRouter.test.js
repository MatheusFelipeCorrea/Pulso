const env = require('../../../../src/config/env');
const router = require('../../../../src/services/ai/aiProviderRouter');
const { extrairJson } = require('../../../../src/services/ai/aiJson');

const respostaGemini = (texto) => ({
    ok: true,
    status: 200,
    json: async () => ({ candidates: [{ content: { parts: [{ text: texto }] } }] }),
});

const respostaOpenRouter = (texto, model = 'free/model') => ({
    ok: true,
    status: 200,
    json: async () => ({ model, choices: [{ message: { content: texto } }] }),
});

const erroHttp = (status, corpo = { error: { message: 'falhou' } }) => ({
    ok: false,
    status,
    text: async () => JSON.stringify(corpo),
});

const chaveUsada = (call) => call[1].headers['x-goog-api-key'];

describe('aiProviderRouter (PULSO-TASK-141)', () => {
    const originalFetch = global.fetch;
    const original = {
        GEMINI_API_KEYS: env.GEMINI_API_KEYS,
        OPENROUTER_API_KEY: env.OPENROUTER_API_KEY,
        OPENROUTER_MODEL: env.OPENROUTER_MODEL,
        GEMINI_AI_MODEL: env.GEMINI_AI_MODEL,
        AI_TIMEOUT_MS: env.AI_TIMEOUT_MS,
    };
    let fetchMock;

    beforeEach(() => {
        router._reiniciar();
        env.GEMINI_API_KEYS = 'chave-a-111,chave-b-222';
        env.OPENROUTER_API_KEY = 'sk-or-segredo-333';
        env.OPENROUTER_MODEL = 'openrouter/free';
        env.GEMINI_AI_MODEL = 'gemini-3.1-flash-lite';
        env.AI_TIMEOUT_MS = '20000';
        fetchMock = jest.fn();
        global.fetch = fetchMock;
    });

    afterEach(() => {
        global.fetch = originalFetch;
        Object.assign(env, original);
    });

    it('sem nenhuma chave responde 503 com mensagem clara e não chama a rede', async () => {
        env.GEMINI_API_KEYS = '';
        env.OPENROUTER_API_KEY = '';

        await expect(router.gerar({ mensagens: [{ papel: 'user', conteudo: 'oi' }] })).rejects.toMatchObject({
            statusCode: 503,
            message: expect.stringContaining('GEMINI_API_KEYS'),
        });
        expect(fetchMock).not.toHaveBeenCalled();
        expect(router.estaConfigurado()).toBe(false);
    });

    it('usa o Gemini com a chave no header, instrução de sistema e JSON', async () => {
        fetchMock.mockResolvedValueOnce(respostaGemini('{"tipo":"resposta","texto":"ok"}'));

        const resultado = await router.gerar({
            sistema: 'Você é o assistente',
            mensagens: [
                { papel: 'user', conteudo: 'oi' },
                { papel: 'assistant', conteudo: 'olá' },
                { papel: 'user', conteudo: '   ' },
            ],
        });

        expect(resultado).toMatchObject({ provedor: 'gemini', modelo: 'gemini-3.1-flash-lite', dados: { tipo: 'resposta' } });
        const [url, opcoes] = fetchMock.mock.calls[0];
        expect(url).toContain('gemini-3.1-flash-lite:generateContent');
        expect(url).not.toContain('key=');
        expect(opcoes.headers['x-goog-api-key']).toBe('chave-a-111');
        const corpo = JSON.parse(opcoes.body);
        expect(corpo.systemInstruction.parts[0].text).toBe('Você é o assistente');
        expect(corpo.contents.map((c) => c.role)).toEqual(['user', 'model']);
        expect(corpo.generationConfig.responseMimeType).toBe('application/json');
    });

    it('faz rodízio entre as chaves do pool a cada chamada', async () => {
        fetchMock.mockResolvedValue(respostaGemini('{"ok":true}'));

        await router.gerar({ mensagens: [{ papel: 'user', conteudo: '1' }] });
        await router.gerar({ mensagens: [{ papel: 'user', conteudo: '2' }] });
        await router.gerar({ mensagens: [{ papel: 'user', conteudo: '3' }] });

        expect(fetchMock.mock.calls.map(chaveUsada)).toEqual(['chave-a-111', 'chave-b-222', 'chave-a-111']);
    });

    it('429 numa chave passa para a próxima e deixa a primeira descansando', async () => {
        fetchMock
            .mockResolvedValueOnce(erroHttp(429))
            .mockResolvedValueOnce(respostaGemini('{"ok":true}'))
            .mockResolvedValueOnce(respostaGemini('{"ok":true}'));

        const primeira = await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'a' }] });
        expect(primeira.provedor).toBe('gemini');
        expect(fetchMock.mock.calls.map(chaveUsada)).toEqual(['chave-a-111', 'chave-b-222']);

        await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'b' }] });
        expect(chaveUsada(fetchMock.mock.calls[2])).toBe('chave-b-222');
    });

    it('todas as chaves Gemini falhando (5xx, timeout, 403) caem no OpenRouter', async () => {
        fetchMock
            .mockResolvedValueOnce(erroHttp(503))
            .mockRejectedValueOnce(Object.assign(new Error('aborted'), { name: 'AbortError' }))
            .mockResolvedValueOnce(respostaOpenRouter('{"tipo":"resposta"}', 'modelo/gratis:free'));

        const resultado = await router.gerar({ sistema: 'sys', mensagens: [{ papel: 'user', conteudo: 'oi' }] });

        expect(resultado).toMatchObject({ provedor: 'openrouter', modelo: 'modelo/gratis:free' });
        const [url, opcoes] = fetchMock.mock.calls[2];
        expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
        expect(opcoes.headers.Authorization).toBe('Bearer sk-or-segredo-333');
        const corpo = JSON.parse(opcoes.body);
        expect(corpo.model).toBe('openrouter/free');
        expect(corpo.messages[0]).toEqual({ role: 'system', content: 'sys' });
        expect(corpo.response_format).toEqual({ type: 'json_object' });
        expect(router.obterEstatisticas().uso).toEqual({
            gemini: { sucesso: 0, falha: 2 },
            openrouter: { sucesso: 1, falha: 0 },
        });
    });

    it('chave inválida (403) fica fora das próximas chamadas', async () => {
        fetchMock
            .mockResolvedValueOnce(erroHttp(403))
            .mockResolvedValueOnce(respostaGemini('{"ok":true}'))
            .mockResolvedValueOnce(respostaGemini('{"ok":true}'));

        await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'a' }] });
        await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'b' }] });

        expect(fetchMock.mock.calls.map(chaveUsada)).toEqual(['chave-a-111', 'chave-b-222', 'chave-b-222']);
    });

    it('timeout na primeira chave vai direto ao OpenRouter (DEV-1-23)', async () => {
        fetchMock
            .mockRejectedValueOnce(Object.assign(new Error('aborted'), { name: 'AbortError' }))
            .mockResolvedValueOnce(respostaOpenRouter('{"ok":true}'));

        const resultado = await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'a' }] });

        expect(resultado.provedor).toBe('openrouter');
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('chave inválida com 400 API_KEY_INVALID também descansa', async () => {
        fetchMock
            .mockResolvedValueOnce(erroHttp(400, { error: { message: 'Bad key', details: [{ reason: 'API_KEY_INVALID' }] } }))
            .mockResolvedValueOnce(respostaGemini('{"ok":true}'))
            .mockResolvedValueOnce(respostaGemini('{"ok":true}'));

        await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'a' }] });
        await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'b' }] });

        expect(fetchMock.mock.calls.map(chaveUsada)).toEqual(['chave-a-111', 'chave-b-222', 'chave-b-222']);
    });

    it('resposta vazia ou sem JSON conta como falha e tenta o próximo provedor', async () => {
        fetchMock
            .mockResolvedValueOnce(respostaGemini(''))
            .mockResolvedValueOnce(respostaGemini('desculpe, não sei'))
            .mockResolvedValueOnce(respostaOpenRouter('```json\n{"tipo":"resposta"}\n```'));

        const resultado = await router.gerar({ mensagens: [{ papel: 'user', conteudo: 'oi' }] });

        expect(resultado.provedor).toBe('openrouter');
        expect(resultado.dados).toEqual({ tipo: 'resposta' });
    });

    it('modo texto não exige JSON nem manda response_format', async () => {
        env.GEMINI_API_KEYS = '';
        fetchMock.mockResolvedValueOnce(respostaOpenRouter('Texto livre'));

        const resultado = await router.gerar({ json: false, mensagens: [{ papel: 'user', conteudo: 'oi' }] });

        expect(resultado).toMatchObject({ texto: 'Texto livre', dados: null, provedor: 'openrouter' });
        expect(JSON.parse(fetchMock.mock.calls[0][1].body).response_format).toBeUndefined();
    });

    it('tudo falhando devolve 503 sem vazar nenhuma chave', async () => {
        fetchMock
            .mockResolvedValueOnce(erroHttp(500, { error: { message: 'erro com chave-a-111 no texto' } }))
            .mockRejectedValueOnce(new Error('rede caiu ao usar chave-b-222'))
            .mockResolvedValueOnce(erroHttp(429, { message: 'limite sk-or-segredo-333' }));
        const logger = require('../../../../src/utils/logger');
        const warn = jest.spyOn(logger, 'warn').mockImplementation(() => {});

        await expect(router.gerar({ mensagens: [{ papel: 'user', conteudo: 'oi' }] })).rejects.toMatchObject({
            statusCode: 503,
            message: 'IA temporariamente indisponível. Tente novamente em alguns minutos.',
        });
        const log = warn.mock.calls.map((call) => call[0]).join(' ');
        expect(log).toContain('[REDACTED]');
        expect(log).not.toMatch(/chave-a-111|chave-b-222|sk-or-segredo-333/);
    });

    it('timeout aborta a chamada pelo AbortController', async () => {
        jest.useFakeTimers();
        env.AI_TIMEOUT_MS = '50';
        env.OPENROUTER_API_KEY = '';
        env.GEMINI_API_KEYS = 'so-uma';
        fetchMock.mockImplementation(
            (_url, { signal }) =>
                new Promise((_resolve, reject) => {
                    signal.addEventListener('abort', () => reject(Object.assign(new Error('abort'), { name: 'AbortError' })));
                })
        );

        const promessa = router.gerar({ mensagens: [{ papel: 'user', conteudo: 'oi' }] });
        const verificacao = expect(promessa).rejects.toMatchObject({ statusCode: 503 });
        await jest.advanceTimersByTimeAsync(60);
        await verificacao;
        jest.useRealTimers();
    });

    it('com imagem envia inlineData ao Gemini e nunca usa o OpenRouter', async () => {
        fetchMock.mockResolvedValue(erroHttp(500)).mockResolvedValueOnce(respostaGemini('{"valor":10}'));

        const resultado = await router.gerar({
            mensagens: [{ papel: 'user', conteudo: 'leia o cupom' }],
            imagem: { mimeType: 'image/png', base64: 'QUJD' },
        });

        expect(resultado.provedor).toBe('gemini');
        const corpo = JSON.parse(fetchMock.mock.calls[0][1].body);
        expect(corpo.contents[0].parts).toEqual([
            { text: 'leia o cupom' },
            { inlineData: { mimeType: 'image/png', data: 'QUJD' } },
        ]);
    });

    it('com imagem e todas as chaves Gemini falhando responde 503 sem tentar o OpenRouter', async () => {
        fetchMock.mockResolvedValue(erroHttp(500));

        await expect(
            router.gerar({ mensagens: [{ papel: 'user', conteudo: 'x' }], imagem: { mimeType: 'image/png', base64: 'QUJD' } })
        ).rejects.toMatchObject({ statusCode: 503 });
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(fetchMock.mock.calls.every((call) => String(call[0]).includes('googleapis'))).toBe(true);
    });

    it('com imagem e sem chave Gemini responde 503 (só OpenRouter configurado)', async () => {
        env.GEMINI_API_KEYS = '';

        await expect(
            router.gerar({ mensagens: [{ papel: 'user', conteudo: 'x' }], imagem: { mimeType: 'image/png', base64: 'QUJD' } })
        ).rejects.toMatchObject({ statusCode: 503, message: expect.stringContaining('imagem') });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('estatísticas expõem só contagens, nunca as chaves', () => {
        const stats = router.obterEstatisticas();
        expect(stats).toMatchObject({ configurado: true, chavesGemini: 2, openRouter: true });
        expect(JSON.stringify(stats)).not.toMatch(/chave-a-111|sk-or-segredo-333/);
    });
});

describe('extrairJson', () => {
    it.each([
        ['{"a":1}', { a: 1 }],
        ['```json\n{"a":2}\n```', { a: 2 }],
        ['Claro! {"a":3} espero ter ajudado', { a: 3 }],
    ])('extrai de %j', (texto, esperado) => {
        expect(extrairJson(texto)).toEqual(esperado);
    });

    it.each([[''], ['sem json'], ['{quebrado'], ['[1,2]'], ['[{"a":1}]'], ['```json\n[{"a":1}]\n```'], [null]])('devolve null para %j', (texto) => {
        expect(extrairJson(texto)).toBeNull();
    });
});
