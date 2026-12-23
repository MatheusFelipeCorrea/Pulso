jest.mock('../../../src/parsers/extractPdfText', () => ({
    extractPdfText: jest.fn(),
}));

const env = require('../../../src/config/env');
const { extractPdfText } = require('../../../src/parsers/extractPdfText');
const { parsePdf } = require('../../../src/parsers/pdfParser');

describe('pdfParser — autenticação Gemini via header (SEC-09 / PULSO-TASK-175)', () => {
    const originalFetch = global.fetch;
    const originalKey = env.GEMINI_API_KEY_PDF;
    let fetchMock;

    beforeEach(() => {
        env.GEMINI_API_KEY_PDF = 'gemini-secret-test-key-999';
        fetchMock = jest.fn();
        global.fetch = fetchMock;
    });

    afterEach(() => {
        global.fetch = originalFetch;
        env.GEMINI_API_KEY_PDF = originalKey;
    });

    it('envia a chave no header x-goog-api-key e nunca na URL ao analisar texto extraído', async () => {
        extractPdfText.mockResolvedValue('Extrato bancário formato customizado sem match local');
        fetchMock.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({
                candidates: [
                    {
                        content: {
                            parts: [
                                {
                                    text: JSON.stringify({
                                        transacoes: [
                                            {
                                                data: '2026-05-10',
                                                valor: 89.9,
                                                descricao: 'Supermercado Central',
                                                tipo: 'DESPESA',
                                            },
                                        ],
                                    }),
                                },
                            ],
                        },
                    },
                ],
            }),
        });

        const result = await parsePdf(Buffer.from('%PDF-1.4 dummy'));

        expect(result.linhas).toHaveLength(1);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [calledUrl, calledOptions] = fetchMock.mock.calls[0];
        expect(calledUrl).not.toContain('key=');
        expect(calledUrl).not.toContain('gemini-secret-test-key-999');
        expect(calledOptions.headers).toMatchObject({
            'Content-Type': 'application/json',
            'x-goog-api-key': 'gemini-secret-test-key-999',
        });
    });

    it('envia x-goog-api-key sem querystring também no fallback de PDF binário e omite a chave em erros', async () => {
        extractPdfText.mockRejectedValue(new Error('PDF escaneado'));
        fetchMock.mockResolvedValueOnce({
            ok: false,
            status: 400,
            text: async () =>
                JSON.stringify({
                    error: {
                        code: 400,
                        message: 'API key invalid: gemini-secret-test-key-999',
                    },
                }),
        });

        let capturedError = null;
        try {
            await parsePdf(Buffer.from('%PDF-1.4 scan'));
        } catch (err) {
            capturedError = err;
        }

        expect(capturedError).toBeTruthy();
        expect(capturedError.statusCode).toBe(502);
        expect(capturedError.message).not.toContain('gemini-secret-test-key-999');
        expect(capturedError.message).toContain('[REDACTED]');

        const [calledUrl, calledOptions] = fetchMock.mock.calls[0];
        expect(calledUrl).not.toContain('key=');
        expect(calledUrl).not.toContain('gemini-secret-test-key-999');
        expect(calledOptions.headers['x-goog-api-key']).toBe('gemini-secret-test-key-999');
    });
});
