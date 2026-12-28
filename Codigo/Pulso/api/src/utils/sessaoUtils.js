const NAVEGADORES = [
    ['Edge', /Edg(?:e|A|iOS)?\/(\d+)/],
    ['Opera', /OPR\/(\d+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/],
    ['Chrome', /(?:Chrome|CriOS)\/(\d+)/],
    ['Safari', /Version\/(\d+).*Safari/],
];

/** Android e iOS vêm antes: o user agent deles também cita Linux e Mac OS. */
const SISTEMAS = [
    ['Android', /Android/],
    ['iOS', /iPhone|iPad|iPod/],
    ['Windows', /Windows/],
    ['macOS', /Mac OS X|Macintosh/],
    ['Linux', /Linux/],
];

const descreverAparelho = (userAgent) => {
    const ua = String(userAgent || '');
    const sistema = SISTEMAS.find(([, regex]) => regex.test(ua))?.[0] ?? null;
    const encontrado = NAVEGADORES.find(([, regex]) => regex.test(ua));
    const navegador = encontrado ? `${encontrado[0]} ${ua.match(encontrado[1])[1]}` : null;

    return { sistema, navegador, movel: sistema === 'Android' || sistema === 'iOS' };
};

/** O IP completo nunca é gravado: só o começo, suficiente para a pessoa reconhecer a rede. */
const mascararIp = (ip) => {
    const valor = String(ip || '').replace(/^::ffff:/, '');
    if (!valor) return null;
    if (valor === '::1') return '127.0.•••.•••';

    if (valor.includes('.')) {
        const [a, b] = valor.split('.');
        return `${a}.${b}.•••.•••`;
    }

    return `${valor.split(':').slice(0, 2).join(':')}:••••`;
};

/** Dados da sessão guardados junto do refresh token. */
const metaDaRequisicao = (req) => ({
    userAgent: req.get?.('user-agent')?.slice(0, 300) ?? null,
    ipMascarado: mascararIp(req.ip),
});

module.exports = { descreverAparelho, mascararIp, metaDaRequisicao };
