/**
 * Resolve imagem de item de compra:
 * 1) URL direta de imagem
 * 2) og:image / twitter:image de página (link da loja ou URL informada)
 * 3) Wikimedia Commons / Wikipedia pelo nome do produto
 */

const dns = require('dns');
const net = require('net');

const WIKI_USER_AGENT = 'PulsoApp/1.0 (https://github.com/MatheusFelipeCorrea/Pulso; compras@pulso.local)';
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)(\?|$)/i;
const FETCH_TIMEOUT_MS = 9000;
const MAX_REDIRECTS = 4;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const MAX_IMAGE_PROBE_BYTES = 10 * 1024 * 1024;

class SsrfBlockedError extends Error {
    constructor(message = 'URL bloqueada por política de segurança') {
        super(message);
        this.name = 'SsrfBlockedError';
    }
}

class ResponseTooLargeError extends Error {
    constructor(message = 'Resposta excede o tamanho máximo permitido') {
        super(message);
        this.name = 'ResponseTooLargeError';
    }
}

const BLOCKED_HOSTNAMES = new Set([
    'localhost',
    'metadata',
    'metadata.google.internal',
    'instance-data',
]);

function stripIpv6Brackets(hostname) {
    return String(hostname || '').replace(/^\[|\]$/g, '').toLowerCase();
}

function isBlockedHostname(hostname) {
    const host = stripIpv6Brackets(hostname);
    if (!host || host.includes('%')) return true;
    if (BLOCKED_HOSTNAMES.has(host)) return true;
    if (
        host.endsWith('.localhost') ||
        host.endsWith('.local') ||
        host.endsWith('.internal')
    ) {
        return true;
    }
    return false;
}

function isBlockedIpv4(ip) {
    const parts = String(ip).split('.');
    if (parts.length !== 4) return true;
    const octets = parts.map((part) => Number(part));
    if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;

    const [a, b, c] = octets;
    if (a === 0) return true; // 0.0.0.0/8 (unspecified / current network)
    if (a === 10) return true; // 10.0.0.0/8 (RFC1918 private)
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT / shared)
    if (a === 127) return true; // 127.0.0.0/8 (loopback)
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local / cloud metadata)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC1918 private)
    if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24 (IETF protocol)
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC1918 private)
    if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 (benchmark)
    if (a >= 224) return true; // 224.0.0.0/4 multicast + 240.0.0.0/4 reserved/broadcast
    return false;
}

function expandIpv6Groups(ip) {
    let normalized = stripIpv6Brackets(ip);
    if (normalized.includes('%')) return null;

    if (normalized.includes('.')) {
        const lastColon = normalized.lastIndexOf(':');
        if (lastColon === -1) return null;
        const v4Part = normalized.slice(lastColon + 1);
        if (net.isIP(v4Part) !== 4) return null;
        const [a, b, c, d] = v4Part.split('.').map(Number);
        const hi = ((a << 8) | b).toString(16);
        const lo = ((c << 8) | d).toString(16);
        normalized = `${normalized.slice(0, lastColon)}:${hi}:${lo}`;
    }

    let groups;
    if (normalized.includes('::')) {
        const parts = normalized.split('::');
        if (parts.length !== 2) return null;
        const left = parts[0] ? parts[0].split(':') : [];
        const right = parts[1] ? parts[1].split(':') : [];
        const missing = 8 - left.length - right.length;
        if (missing < 1) return null;
        groups = [...left, ...Array(missing).fill('0'), ...right];
    } else {
        groups = normalized.split(':');
    }

    if (groups.length !== 8) return null;
    const nums = groups.map((g) => (/^[0-9a-f]{1,4}$/i.test(g) ? parseInt(g, 16) : NaN));
    return nums.some((n) => Number.isNaN(n)) ? null : nums;
}

function groupsToIpv4(hi, lo) {
    return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

function isBlockedIpv6(ip) {
    const groups = expandIpv6Groups(ip);
    if (!groups) return true;

    const allZero = groups.every((g) => g === 0);
    if (allZero) return true; // :: (unspecified)

    const firstSevenZero = groups.slice(0, 7).every((g) => g === 0);
    if (firstSevenZero && groups[7] === 1) return true; // ::1 (loopback)

    const firstFiveZero = groups.slice(0, 5).every((g) => g === 0);
    if (firstFiveZero && (groups[5] === 0xffff || groups[5] === 0)) {
        // ::ffff:0:0/96 (IPv4-mapped) ou ::/96 (IPv4-compatible)
        return isBlockedIpv4(groupsToIpv4(groups[6], groups[7]));
    }

    if (
        groups[0] === 0x0064 &&
        groups[1] === 0xff9b &&
        groups.slice(2, 6).every((g) => g === 0)
    ) {
        // 64:ff9b::/96 (NAT64)
        return isBlockedIpv4(groupsToIpv4(groups[6], groups[7]));
    }

    if (groups[0] === 0x2002) {
        // 2002::/16 (6to4)
        if (isBlockedIpv4(groupsToIpv4(groups[1], groups[2]))) return true;
    }

    if (groups[0] === 0x0100 && groups.slice(1, 4).every((g) => g === 0)) return true; // 100::/64 discard
    if ((groups[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local (incl. fd00:ec2::254)
    if ((groups[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
    if ((groups[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 site-local
    if ((groups[0] & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    return false;
}

function isBlockedIp(ip) {
    const clean = stripIpv6Brackets(ip);
    const version = net.isIP(clean);
    if (version === 4) return isBlockedIpv4(clean);
    if (version === 6) return isBlockedIpv6(clean);
    return true;
}

async function assertSafeExternalUrl(rawUrl) {
    let parsed;
    try {
        parsed = new URL(String(rawUrl ?? '').trim());
    } catch {
        throw new SsrfBlockedError('URL inválida');
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new SsrfBlockedError('Apenas URLs http/https são permitidas');
    }

    if (parsed.username || parsed.password) {
        throw new SsrfBlockedError('Credenciais em URL não são permitidas');
    }

    if (isBlockedHostname(parsed.hostname)) {
        throw new SsrfBlockedError('Host bloqueado');
    }

    const host = stripIpv6Brackets(parsed.hostname);
    const ipVersion = net.isIP(host);
    if (ipVersion !== 0) {
        if (isBlockedIp(host)) {
            throw new SsrfBlockedError('Endereço IP bloqueado');
        }
        return parsed.toString();
    }

    let records;
    try {
        records = await dns.promises.lookup(host, { all: true, verbatim: true });
    } catch {
        throw new Error('Falha ao resolver DNS do host');
    }

    const list = Array.isArray(records) ? records : records ? [records] : [];
    if (!list.length) {
        throw new SsrfBlockedError('Host sem endereço DNS válido');
    }

    for (const record of list) {
        const address = typeof record === 'string' ? record : record?.address;
        if (!address || isBlockedIp(address)) {
            throw new SsrfBlockedError('Host resolve para endereço IP interno ou privado');
        }
    }

    return parsed.toString();
}

const REJECT_COMMONS_FILE =
    /(flag|bandeira|logo|escudo|coat of arms|mapa|icon|seal|emblem|svg|diagram|locator|heraldic|arms of|screenshot of wikipedia)/i;

const PREFER_PRODUCT_FILE =
    /(product|produto|smartphone|iphone|laptop|notebook|headphone|fone|watch|camera|console|tablet)/i;

function decodeHtmlEntities(value) {
    return String(value ?? '')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}

function isHttpUrl(value) {
    try {
        const parsed = new URL(String(value).trim());
        return ['http:', 'https:'].includes(parsed.protocol);
    } catch {
        return false;
    }
}

function isDirectImageUrl(url) {
    if (!isHttpUrl(url)) return false;
    try {
        const { pathname } = new URL(url);
        if (IMAGE_EXT.test(pathname)) return true;
        if (/\/images?\/|\/img\/|\/media\/|\/upload\//i.test(pathname)) return true;
    } catch {
        return false;
    }
    return false;
}

async function fetchWithTimeout(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

function isRedirectStatus(status) {
    return status >= 300 && status < 400;
}

function cancelResponseBody(response) {
    try {
        response?.body?.cancel?.()?.catch?.(() => {});
    } catch {
        // ignora falha ao descartar stream
    }
}

// PULSO-TASK-174 (SEC-03): valida cada salto de redirect contra hosts/IPs internos e limita saltos
async function safeFetch(initialUrl, options = {}) {
    let currentUrl = String(initialUrl ?? '').trim();

    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
        currentUrl = await assertSafeExternalUrl(currentUrl);
        const response = await fetchWithTimeout(currentUrl, {
            ...options,
            redirect: 'manual',
        });

        if (!isRedirectStatus(response.status)) {
            return { response, finalUrl: currentUrl };
        }

        const location = response.headers?.get?.('location');
        cancelResponseBody(response);

        if (!location) {
            throw new SsrfBlockedError('Redirecionamento sem destino');
        }
        if (hop >= MAX_REDIRECTS) {
            throw new SsrfBlockedError('Limite de redirecionamentos excedido');
        }

        currentUrl = new URL(location, currentUrl).toString();
    }

    throw new SsrfBlockedError('Limite de redirecionamentos excedido');
}

async function readTextWithLimit(response, maxBytes = MAX_RESPONSE_BYTES) {
    const contentLengthHeader = response.headers?.get?.('content-length');
    if (contentLengthHeader != null && contentLengthHeader !== '') {
        const declared = Number(contentLengthHeader);
        if (Number.isFinite(declared) && declared > maxBytes) {
            cancelResponseBody(response);
            throw new ResponseTooLargeError();
        }
    }

    if (response.body && typeof response.body.getReader === 'function') {
        const reader = response.body.getReader();
        const chunks = [];
        let total = 0;
        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const buf = Buffer.isBuffer(value) ? value : Buffer.from(value);
                total += buf.length;
                if (total > maxBytes) {
                    await reader.cancel().catch(() => {});
                    throw new ResponseTooLargeError();
                }
                chunks.push(buf);
            }
        } finally {
            try {
                reader.releaseLock();
            } catch {
                // lock já liberado
            }
        }
        return Buffer.concat(chunks, total).toString('utf8');
    }

    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > maxBytes) {
        throw new ResponseTooLargeError();
    }
    return text;
}

async function readJsonWithLimit(response, maxBytes = MAX_RESPONSE_BYTES) {
    if (
        (!response.body || typeof response.body.getReader !== 'function') &&
        typeof response.text !== 'function' &&
        typeof response.json === 'function'
    ) {
        const contentLengthHeader = response.headers?.get?.('content-length');
        if (contentLengthHeader != null && Number(contentLengthHeader) > maxBytes) {
            throw new ResponseTooLargeError();
        }
        return response.json();
    }
    const raw = await readTextWithLimit(response, maxBytes);
    return JSON.parse(raw);
}

async function validateImageReachable(url) {
    try {
        const { response: head, finalUrl } = await safeFetch(url, {
            method: 'HEAD',
            headers: { 'User-Agent': WIKI_USER_AGENT },
        });
        const headLength = Number(head.headers?.get?.('content-length') || 0);
        if (headLength > MAX_IMAGE_PROBE_BYTES) {
            throw new ResponseTooLargeError();
        }
        if (head.ok) {
            const type = head.headers.get('content-type') || '';
            if (type.startsWith('image/')) return finalUrl;
        }
    } catch (err) {
        if (err instanceof SsrfBlockedError || err instanceof ResponseTooLargeError) {
            throw err;
        }
        // tenta GET parcial abaixo
    }

    try {
        const { response: get, finalUrl } = await safeFetch(url, {
            method: 'GET',
            headers: { 'User-Agent': WIKI_USER_AGENT, Range: 'bytes=0-0' },
        });
        const getLength = Number(get.headers?.get?.('content-length') || 0);
        cancelResponseBody(get);
        if (getLength > MAX_IMAGE_PROBE_BYTES) {
            throw new ResponseTooLargeError();
        }
        if (!get.ok) return null;
        const type = get.headers.get('content-type') || '';
        return type.startsWith('image/') ? finalUrl : null;
    } catch (err) {
        if (err instanceof SsrfBlockedError || err instanceof ResponseTooLargeError) {
            throw err;
        }
        return null;
    }
}

function extractMetaImage(html) {
    if (!html) return null;
    const patterns = [
        /property=["']og:image:secure_url["'][^>]*content=["']([^"']+)["']/i,
        /content=["']([^"']+)["'][^>]*property=["']og:image:secure_url["']/i,
        /property=["']og:image["'][^>]*content=["']([^"']+)["']/i,
        /content=["']([^"']+)["'][^>]*property=["']og:image["']/i,
        /name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i,
        /content=["']([^"']+)["'][^>]*name=["']twitter:image["']/i,
    ];

    for (const pattern of patterns) {
        const match = html.match(pattern);
        if (match?.[1]) {
            const decoded = decodeHtmlEntities(match[1]).trim();
            if (isHttpUrl(decoded)) return decoded;
        }
    }
    return null;
}

async function fetchOgImageFromPage(pageUrl) {
    if (!isHttpUrl(pageUrl)) return null;

    try {
        const { response } = await safeFetch(pageUrl, {
            headers: {
                Accept: 'text/html,application/xhtml+xml',
                'User-Agent': WIKI_USER_AGENT,
            },
        });
        if (!response.ok) {
            cancelResponseBody(response);
            return null;
        }

        const html = (await readTextWithLimit(response, MAX_RESPONSE_BYTES)).slice(0, 400_000);
        const imageUrl = extractMetaImage(html);
        if (!imageUrl) return null;

        await assertSafeExternalUrl(imageUrl);

        if (isDirectImageUrl(imageUrl)) {
            const valid = await validateImageReachable(imageUrl);
            return valid || imageUrl;
        }

        return imageUrl;
    } catch {
        return null;
    }
}

async function fetchWikiProductThumbnail(title) {
    const encodedTitle = encodeURIComponent(String(title).trim());
    for (const lang of ['pt', 'en']) {
        try {
            const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodedTitle}`;
            const { response } = await safeFetch(url, {
                headers: { Accept: 'application/json', 'User-Agent': WIKI_USER_AGENT },
            });
            if (!response.ok) {
                cancelResponseBody(response);
                continue;
            }
            const data = await readJsonWithLimit(response, MAX_RESPONSE_BYTES);
            const source = data?.thumbnail?.source;
            if (source && !/(Flag_of|logo|icon)/i.test(source)) {
                const candidate = source.replace(/\/(\d+)px-/, '/330px-');
                await assertSafeExternalUrl(candidate);
                return candidate;
            }
        } catch {
            // próximo idioma
        }
    }
    return null;
}

async function searchCommonsProductImage(query) {
    const params = new URLSearchParams({
        action: 'query',
        generator: 'search',
        gsrnamespace: '6',
        gsrsearch: query,
        gsrlimit: '10',
        prop: 'imageinfo',
        iiprop: 'url|thumburl',
        iiurlwidth: '330',
        format: 'json',
    });

    try {
        const { response } = await safeFetch(
            `https://commons.wikimedia.org/w/api.php?${params}`,
            { headers: { 'User-Agent': WIKI_USER_AGENT } }
        );
        if (!response.ok) {
            cancelResponseBody(response);
            return null;
        }

        const data = await readJsonWithLimit(response, MAX_RESPONSE_BYTES);
        const pages = data?.query?.pages;
        if (!pages) return null;

        const candidates = Object.values(pages)
            .map((page) => {
                const info = page.imageinfo?.[0];
                return {
                    title: page.title || '',
                    url: info?.thumburl || info?.url || null,
                };
            })
            .filter((item) => item.url && !REJECT_COMMONS_FILE.test(item.title));

        const preferred = candidates.find((item) => PREFER_PRODUCT_FILE.test(item.title));
        const selectedUrl = preferred?.url || candidates[0]?.url || null;
        if (!selectedUrl) return null;
        await assertSafeExternalUrl(selectedUrl);
        return selectedUrl;
    } catch {
        return null;
    }
}

function buildProductSearchQueries(nome) {
    const base = String(nome ?? '').trim();
    if (!base) return [];

    const queries = [base, `${base} product`];
    if (/iphone|macbook|ipad|galaxy|playstation|xbox/i.test(base)) {
        queries.unshift(base);
    }
    return [...new Set(queries.filter((q) => q.length > 2))];
}

async function searchInternetProductImage(nome) {
    const queries = buildProductSearchQueries(nome);
    for (const query of queries) {
        const wiki = await fetchWikiProductThumbnail(query);
        if (wiki) return wiki;

        const commons = await searchCommonsProductImage(query);
        if (commons) return commons;
    }
    return null;
}

/**
 * @param {{ nome?: string, imagemUrl?: string|null, linkProduto?: string|null, buscarNaInternet?: boolean }} input
 * @returns {Promise<{ imagemUrl: string|null, fonte: string|null, blocked?: boolean }>}
 */
async function resolvePurchaseItemImage(input = {}) {
    const nome = String(input.nome ?? '').trim();
    const imagemUrl = input.imagemUrl?.trim() || null;
    const linkProduto = input.linkProduto?.trim() || null;
    const buscarNaInternet = input.buscarNaInternet !== false;
    let imagemUrlBloqueada = false;

    if (imagemUrl) {
        try {
            await assertSafeExternalUrl(imagemUrl);
            if (isDirectImageUrl(imagemUrl)) {
                const valid = await validateImageReachable(imagemUrl);
                return { imagemUrl: valid || imagemUrl, fonte: 'url_direta' };
            }

            const fromPage = await fetchOgImageFromPage(imagemUrl);
            if (fromPage) return { imagemUrl: fromPage, fonte: 'pagina_imagem' };
        } catch {
            imagemUrlBloqueada = true;
        }
    }

    if (linkProduto) {
        const fromStore = await fetchOgImageFromPage(linkProduto);
        if (fromStore) return { imagemUrl: fromStore, fonte: 'link_produto' };
    }

    if (buscarNaInternet && nome) {
        const fromWeb = await searchInternetProductImage(nome);
        if (fromWeb) return { imagemUrl: fromWeb, fonte: 'busca_internet' };
    }

    return imagemUrlBloqueada
        ? { imagemUrl: null, fonte: null, blocked: true }
        : { imagemUrl: null, fonte: null };
}

module.exports = {
    resolvePurchaseItemImage,
    isDirectImageUrl,
    isHttpUrl,
    isBlockedIp,
    assertSafeExternalUrl,
    SsrfBlockedError,
    ResponseTooLargeError,
    MAX_REDIRECTS,
    MAX_RESPONSE_BYTES,
};
