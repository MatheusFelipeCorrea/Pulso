const prisma = require('../../config/database');
const { PERGUNTAS } = require('../../../prisma/seeds/quizQuestions');
const { DICAS } = require('../../../prisma/seeds/financialTips');

const LOTE = 50;

const CAMPOS_PERGUNTA = ['tema', 'dificuldade', 'tags', 'enunciado', 'alternativas', 'indiceCorreto', 'explicacao', 'tipo', 'ativa'];
const CAMPOS_DICA = ['tema', 'tags', 'texto', 'ativa'];

const assinatura = (item, campos) => JSON.stringify(campos.map((c) => item[c]));

const emLotes = async (operacoes) => {
    for (let i = 0; i < operacoes.length; i += LOTE) {
        await prisma.$transaction(operacoes.slice(i, i + LOTE));
    }
};

/**
 * Leva o banco curado (`prisma/seeds`) para o banco de dados: cria o que é novo, atualiza o que
 * mudou e desativa o que saiu da lista. Rodar de novo sem mudanças não escreve nada.
 */
const sincronizar = async (modelo, itens, campos) => {
    const existentes = await prisma[modelo].findMany({ select: { codigo: true, ...Object.fromEntries(campos.map((c) => [c, true])) } });
    const porCodigo = new Map(existentes.map((e) => [e.codigo, e]));
    const codigos = new Set(itens.map((i) => i.codigo));

    const operacoes = itens
        .filter((item) => {
            const atual = porCodigo.get(item.codigo);
            return !atual || assinatura(atual, campos) !== assinatura(item, campos);
        })
        .map((item) => prisma[modelo].upsert({ where: { codigo: item.codigo }, create: item, update: item }));

    const removidos = existentes.filter((e) => !codigos.has(e.codigo) && e.ativa).map((e) => e.codigo);
    if (removidos.length) {
        operacoes.push(prisma[modelo].updateMany({ where: { codigo: { in: removidos } }, data: { ativa: false } }));
    }

    await emLotes(operacoes);
    return { gravados: operacoes.length - (removidos.length ? 1 : 0), desativados: removidos.length };
};

const sincronizarConteudo = async () => ({
    perguntas: await sincronizar('perguntaQuiz', PERGUNTAS, CAMPOS_PERGUNTA),
    dicas: await sincronizar('dicaFinanceira', DICAS, CAMPOS_DICA),
});

let conteudoGarantido = null;

/** Uma sincronização por processo; se falhar, a próxima chamada tenta de novo. */
const garantirConteudo = () => {
    conteudoGarantido ??= sincronizarConteudo().catch((error) => {
        conteudoGarantido = null;
        throw error;
    });
    return conteudoGarantido;
};

module.exports = {
    sincronizarConteudo,
    garantirConteudo,
};
