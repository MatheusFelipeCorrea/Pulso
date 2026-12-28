const prisma = require('../config/database');
const logger = require('../utils/logger');
const { chaveDescricao } = require('../utils/chaveDescricao');
const { isOutros } = require('../utils/importCategoryRules');

const TIPOS_APRENDIVEIS = new Set(['RECEITA', 'DESPESA']);

const listarRegras = (usuarioId) =>
    prisma.regraCategorizacao.findMany({
        where: { usuarioId },
        select: { tipo: true, chave: true, categoriaId: true },
    });

/**
 * RF-159 — procura a regra aprendida: primeiro a chave idêntica; depois a regra mais específica
 * cujas palavras estejam todas na descrição ("ifood" casa com "ifood sabor").
 */
const encontrarRegra = (descricao, tipo, regras = []) => {
    const chave = chaveDescricao(descricao);
    if (!chave) return null;
    const palavras = new Set(chave.split(' '));

    const doTipo = regras.filter((r) => r.tipo === tipo);
    const exata = doTipo.find((r) => r.chave === chave);
    if (exata) return exata.categoriaId;

    const contidas = doTipo
        .filter((r) => r.chave.split(' ').every((palavra) => palavras.has(palavra)))
        .sort((a, b) => b.chave.length - a.chave.length);
    return contidas[0]?.categoriaId ?? null;
};

/**
 * Guarda a escolha do usuário. Escolher "Outros" apaga a regra em vez de aprender.
 * Aprender é complemento: uma falha aqui nunca derruba a importação nem a edição.
 */
const aprender = async (usuarioId, { descricao, tipo, categoria }) => {
    const chave = chaveDescricao(descricao);
    if (!chave || !categoria?.id || !TIPOS_APRENDIVEIS.has(tipo)) return;

    try {
        if (isOutros(categoria)) {
            await prisma.regraCategorizacao.deleteMany({ where: { usuarioId, tipo, chave } });
            return;
        }
        await prisma.regraCategorizacao.upsert({
            where: { usuarioId_tipo_chave: { usuarioId, tipo, chave } },
            create: { usuarioId, tipo, chave, categoriaId: categoria.id },
            update: { categoriaId: categoria.id },
        });
    } catch (error) {
        logger.warn(`Falha ao aprender categorização: ${error.message}`);
    }
};

module.exports = { listarRegras, encontrarRegra, aprender };
