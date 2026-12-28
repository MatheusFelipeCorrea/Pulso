const env = require('../../config/env');
const { AiProviderError, lerErro } = require('./aiProviderError');

const URL_OPENROUTER = 'https://openrouter.ai/api/v1/chat/completions';

/** Chama o OpenRouter (API compatível com OpenAI) como fallback do pool Gemini. */
const gerarComOpenRouter = async ({ chave, modelo, sistema, mensagens, json, temperatura, maxTokens, signal }) => {
    const response = await fetch(URL_OPENROUTER, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${chave}`,
            'X-Title': 'Pulso',
            ...(env.FRONTEND_URL ? { 'HTTP-Referer': env.FRONTEND_URL } : {}),
        },
        body: JSON.stringify({
            model: modelo,
            messages: [
                ...(sistema ? [{ role: 'system', content: sistema }] : []),
                ...mensagens.map((mensagem) => ({
                    role: mensagem.papel === 'assistant' ? 'assistant' : 'user',
                    content: mensagem.conteudo,
                })),
            ],
            temperature: temperatura,
            max_tokens: maxTokens,
            ...(json ? { response_format: { type: 'json_object' } } : {}),
        }),
        signal,
    });

    if (!response.ok) {
        const mensagem = await lerErro(response, [chave]);
        throw new AiProviderError(`OpenRouter ${response.status}: ${mensagem}`, {
            provedor: 'openrouter',
            status: response.status,
        });
    }

    const payload = await response.json();
    const conteudo = payload?.choices?.[0]?.message?.content;
    return { texto: typeof conteudo === 'string' ? conteudo : '', modelo: payload?.model ?? modelo };
};

module.exports = { gerarComOpenRouter, URL_OPENROUTER };
