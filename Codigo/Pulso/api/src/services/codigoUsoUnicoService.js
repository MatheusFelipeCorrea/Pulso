const crypto = require('crypto');
const prisma = require('../config/database');
const logger = require('../utils/logger');
const { isPrismaUniqueViolation } = require('../utils/prismaErrors');

// PULSO-TASK-232: registro de uso único (state OAuth, exchange do login Google) na tabela
// `codigos_uso_unico`. A PK é o hash do código, então o `create` é atômico entre instâncias:
// a segunda gravação recebe P2002 e o código é tratado como já usado.

const TIPOS = Object.freeze({
    OAUTH_EXCHANGE: 'oauth_exchange',
    GOOGLE_CALENDAR_STATE: 'google_calendar_state',
});

const LIMPEZA_INTERVALO_MS = 60 * 60 * 1000;

/** Fallback quando o banco falha por outro motivo: mesmo controle em memória de antes (por instância). */
const usadosEmMemoria = new Map();
let ultimaLimpeza = 0;

/** O código nunca é gravado em texto puro; o tipo entra no hash para separar os fluxos. */
const hashCodigo = (tipo, codigo) =>
    crypto.createHash('sha256').update(`${tipo}:${codigo}`).digest('hex');

const paraData = (expiraEm) => (expiraEm instanceof Date ? expiraEm : new Date(expiraEm));

const limparMemoria = (agora) => {
    for (const [chave, expiraEm] of usadosEmMemoria) {
        if (expiraEm <= agora) usadosEmMemoria.delete(chave);
    }
};

/** Limpeza oportunista dos expirados, no máximo a cada hora e sem bloquear o fluxo. */
const limparExpiradosSeNecessario = (agora) => {
    limparMemoria(agora);
    if (agora - ultimaLimpeza < LIMPEZA_INTERVALO_MS) return;
    ultimaLimpeza = agora;

    Promise.resolve()
        .then(() => prisma.codigoUsoUnico.deleteMany({ where: { expiraEm: { lt: new Date(agora) } } }))
        .catch((error) => {
            logger.warn(`Falha ao limpar códigos de uso único expirados: ${error?.message}`);
        });
};

/**
 * Marca o código como usado.
 * @param {string} tipo
 * @param {string} codigo
 * @param {Date|number} expiraEm quando o registro pode ser descartado
 * @returns {Promise<boolean>} true no primeiro uso; false se já foi usado
 */
const consumir = async (tipo, codigo, expiraEm) => {
    const agora = Date.now();
    const chave = hashCodigo(tipo, codigo);
    const expira = paraData(expiraEm);

    limparExpiradosSeNecessario(agora);

    if (usadosEmMemoria.has(chave)) return false;

    try {
        await prisma.codigoUsoUnico.create({ data: { chave, tipo, expiraEm: expira } });
    } catch (error) {
        if (isPrismaUniqueViolation(error)) return false;

        logger.warn(
            `Banco indisponível para registrar código de uso único (${tipo}); usando controle em memória: ${error?.message}`
        );
        if (usadosEmMemoria.has(chave)) return false;
    }

    usadosEmMemoria.set(chave, expira.getTime());
    return true;
};

/** Só para testes. */
const _resetarEstado = () => {
    usadosEmMemoria.clear();
    ultimaLimpeza = 0;
};

module.exports = {
    TIPOS,
    LIMPEZA_INTERVALO_MS,
    consumir,
    hashCodigo,
    _resetarEstado,
};
