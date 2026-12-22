const dns = require('dns');
const {
    resolvePurchaseItemImage,
    isBlockedIp,
    assertSafeExternalUrl,
    MAX_REDIRECTS,
    MAX_RESPONSE_BYTES,
} = require('../../../src/services/purchaseItemImageService');

describe('purchaseItemImageService — proteção contra SSRF (SEC-03 / PULSO-TASK-174)', () => {
    let lookupSpy;
    let fetchMock;
    const originalFetch = global.fetch;

    beforeEach(() => {
        lookupSpy = jest
            .spyOn(dns.promises, 'lookup')
            .mockResolvedValue([{ address: '93.184.216.34', family: 4 }]);
        fetchMock = jest.fn();
        global.fetch = fetchMock;
    });

    afterEach(() => {
        global.fetch = originalFetch;
    });

    it.each([
        '127.0.0.1',
        '127.0.1.1',
        '10.0.0.5',
        '172.16.0.1',
        '172.31.255.254',
        '192.168.1.10',
        '169.254.169.254',
        '100.64.0.1',
        '0.0.0.0',
        '::1',
        '::',
        'fe80::1',
        'fc00::1',
        'fd00:ec2::254',
        '::ffff:127.0.0.1',
        '::ffff:169.254.169.254',
    ])('identifica o IP interno/reservado %s como bloqueado', (ip) => {
        expect(isBlockedIp(ip)).toBe(true);
    });

    it('permite IPs públicos IPv4 e IPv6', () => {
        expect(isBlockedIp('93.184.216.34')).toBe(false);
        expect(isBlockedIp('2606:2800:220:1:248:1893:25c8:1946')).toBe(false);
    });

    it.each([
        'ftp://loja.com/img/produto.jpg',
        'file:///etc/passwd',
        'javascript:alert(1)',
        'http://localhost:3000/img/foto.png',
        'http://127.0.0.1/img/foto.png',
        'http://169.254.169.254/latest/meta-data/',
        'http://[::1]:8080/img/foto.png',
        'http://metadata.google.internal/computeMetadata/v1/',
    ])('bloqueia esquema inválido ou host interno antes do fetch: %s', async (unsafeUrl) => {
        await expect(assertSafeExternalUrl(unsafeUrl)).rejects.toThrow();
        const resultado = await resolvePurchaseItemImage({
            imagemUrl: unsafeUrl,
            buscarNaInternet: false,
        });
        expect(resultado).toMatchObject({ imagemUrl: null, fonte: null });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('bloqueia domínio público cujo DNS resolve para IP privado (DNS rebinding/interno)', async () => {
        lookupSpy.mockResolvedValue([
            { address: '93.184.216.34', family: 4 },
            { address: '10.10.0.5', family: 4 },
        ]);

        const resultado = await resolvePurchaseItemImage({
            linkProduto: 'https://intranet.exemplo.com/produto/123',
            buscarNaInternet: false,
        });

        expect(resultado).toEqual({ imagemUrl: null, fonte: null });
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('revalida cada salto de redirecionamento e bloqueia redirect para metadata/loopback', async () => {
        fetchMock.mockResolvedValueOnce({
            ok: false,
            status: 302,
            headers: new Headers({
                location: 'http://169.254.169.254/latest/meta-data/iam/security-credentials/',
            }),
        });

        const resultado = await resolvePurchaseItemImage({
            imagemUrl: 'https://loja-publica.com/img/redirect.jpg',
            buscarNaInternet: false,
        });

        expect(resultado).toMatchObject({ imagemUrl: null, fonte: null });
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith(
            'https://loja-publica.com/img/redirect.jpg',
            expect.objectContaining({ redirect: 'manual' })
        );
    });

    it('interrompe cadeia de redirecionamentos acima do limite permitido', async () => {
        for (let i = 0; i <= MAX_REDIRECTS + 2; i += 1) {
            fetchMock.mockResolvedValueOnce({
                ok: false,
                status: 302,
                headers: new Headers({
                    location: `https://loja-publica.com/passo-${i + 1}`,
                }),
            });
        }

        const resultado = await resolvePurchaseItemImage({
            linkProduto: 'https://loja-publica.com/passo-0',
            buscarNaInternet: false,
        });

        expect(resultado).toEqual({ imagemUrl: null, fonte: null });
        expect(fetchMock).toHaveBeenCalledTimes(MAX_REDIRECTS + 1);
    });

    it('rejeita respostas HTML que excedem o limite de tamanho', async () => {
        fetchMock.mockResolvedValueOnce({
            ok: true,
            status: 200,
            headers: new Headers({
                'content-type': 'text/html',
                'content-length': String(MAX_RESPONSE_BYTES + 1024),
            }),
            text: async () =>
                '<meta property="og:image" content="https://cdn.loja.com/img/produto.jpg">',
        });

        const resultado = await resolvePurchaseItemImage({
            linkProduto: 'https://loja-publica.com/produto-gigante',
            buscarNaInternet: false,
        });

        expect(resultado).toEqual({ imagemUrl: null, fonte: null });
    });

    it('extrai og:image válida quando URL e DNS são públicos e dentro dos limites', async () => {
        fetchMock
            .mockResolvedValueOnce({
                ok: true,
                status: 200,
                headers: new Headers({ 'content-type': 'text/html' }),
                text: async () =>
                    '<html><head><meta property="og:image" content="https://cdn.loja.com/img/notebook.jpg"></head></html>',
            })
            .mockResolvedValueOnce({
                ok: true,
                status: 200,
                headers: new Headers({ 'content-type': 'image/jpeg', 'content-length': '20480' }),
            });

        const resultado = await resolvePurchaseItemImage({
            linkProduto: 'https://loja-publica.com/notebook',
            buscarNaInternet: false,
        });

        expect(resultado).toEqual({
            imagemUrl: 'https://cdn.loja.com/img/notebook.jpg',
            fonte: 'link_produto',
        });
    });
});
