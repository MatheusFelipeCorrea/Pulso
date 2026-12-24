const { AiProviderError, lerErro } = require('./aiProviderError');

const urlDoModelo = (modelo) =>
    `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;

/**
 * Chama o `generateContent` do Gemini com uma chave do pool. A chave vai no header
 * `x-goog-api-key`, nunca na URL (PULSO-TASK-175).
 */
const gerarComGemini = async ({ chave, modelo, sistema, mensagens, json, temperatura, maxTokens, signal, imagem }) => {
    // A imagem (cupom) vai como `inlineData` na última mensagem do usuário e só existe em memória.
    const ultimoDoUsuario = imagem ? mensagens.map((m) => m.papel).lastIndexOf('user') : -1;
    const response = await fetch(urlDoModelo(modelo), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
        body: JSON.stringify({
            ...(sistema ? { systemInstruction: { parts: [{ text: sistema }] } } : {}),
            contents: mensagens.map((mensagem, indice) => ({
                role: mensagem.papel === 'assistant' ? 'model' : 'user',
                parts: [
                    { text: mensagem.conteudo },
                    ...(indice === ultimoDoUsuario
                        ? [{ inlineData: { mimeType: imagem.mimeType, data: imagem.base64 } }]
                        : []),
                ],
            })),
            generationConfig: {
                temperature: temperatura,
                maxOutputTokens: maxTokens,
                ...(json ? { responseMimeType: 'application/json' } : {}),
            },
        }),
        signal,
    });

    if (!response.ok) {
        const mensagem = await lerErro(response, [chave]);
        throw new AiProviderError(`Gemini ${response.status}: ${mensagem}`, {
            provedor: 'gemini',
            status: response.status,
        });
    }

    const payload = await response.json();
    return payload?.candidates?.[0]?.content?.parts?.map((parte) => parte.text ?? '').join('') ?? '';
};

module.exports = { gerarComGemini };
