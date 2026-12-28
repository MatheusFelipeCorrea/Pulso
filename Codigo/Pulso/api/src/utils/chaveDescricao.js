const { normalize } = require('./recursoCategoriaRules');

/** Termos de extrato bancário que não identificam o estabelecimento ou a pessoa. */
const RUIDO = new Set([
    'compra', 'compras', 'cartao', 'debito', 'credito', 'pagamento', 'pagto', 'pag', 'pgto',
    'pix', 'ted', 'doc', 'transferencia', 'transf', 'enviado', 'enviada', 'recebido', 'recebida',
    'boleto', 'fatura', 'parcela', 'parc', 'autorizado', 'no', 'na', 'em', 'de', 'da', 'do',
    'para', 'por', 'br', 'bra', 'ltda', 'sa', 'me',
]);

const TAMANHO_MAXIMO = 120;

/**
 * RF-159 — reduz a descrição ao que identifica o lançamento: sem acento, números, datas,
 * pontuação e termos genéricos de extrato. Devolve `null` se não sobrar nada útil.
 */
const chaveDescricao = (descricao) => {
    const tokens = normalize(descricao)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .split(/[^a-z]+/)
        .filter((token) => token.length > 1 && !RUIDO.has(token));

    const chave = tokens.join(' ').slice(0, TAMANHO_MAXIMO).trim();
    return chave.length >= 3 ? chave : null;
};

module.exports = { chaveDescricao };
