const { Prisma } = require('@prisma/client');
const prisma = require('../../config/database');
const AppError = require('../../utils/appError');
const { mapConversa, mapMensagem } = require('./chatMessageMapper');

/**
 * Conversas do chat no estilo ChatGPT (RF-217, RN-130). TODA consulta filtra por `usuarioId` do
 * token: conversa ou mensagem de outro usuário é "não encontrada" (404), nunca "proibida".
 */

const LIMITE_CONVERSAS = 50;
const LIMITE_MENSAGENS_LISTADAS = 300;
const TITULO_PADRAO = 'Nova conversa';
const TITULO_MAX = 80;
const TITULO_AUTOMATICO_MAX = 60;

const tituloDaMensagem = (texto) => {
    const limpo = String(texto ?? '').replace(/\s+/g, ' ').trim();
    if (!limpo) return TITULO_PADRAO;
    if (limpo.length <= TITULO_AUTOMATICO_MAX) return limpo;
    const corte = limpo.slice(0, TITULO_AUTOMATICO_MAX - 1);
    const ultimoEspaco = corte.lastIndexOf(' ');
    return `${(ultimoEspaco > 20 ? corte.slice(0, ultimoEspaco) : corte).trim()}…`;
};

const listarConversas = async (usuarioId) => {
    const conversas = await prisma.conversaChat.findMany({
        where: { usuarioId },
        orderBy: { atualizadoEm: 'desc' },
        take: LIMITE_CONVERSAS,
    });
    return conversas.map(mapConversa);
};

const criarConversa = async (usuarioId, titulo = TITULO_PADRAO) => {
    const total = await prisma.conversaChat.count({ where: { usuarioId } });
    if (total >= LIMITE_CONVERSAS) {
        throw new AppError(`Você já tem ${LIMITE_CONVERSAS} conversas. Exclua alguma para criar outra.`, 409);
    }
    const conversa = await prisma.conversaChat.create({
        data: { usuarioId, titulo: String(titulo).slice(0, TITULO_MAX) },
    });
    return mapConversa(conversa);
};

const buscarConversa = async (usuarioId, conversaId) => {
    const conversa = await prisma.conversaChat.findFirst({ where: { id: String(conversaId), usuarioId } });
    if (!conversa) throw new AppError('Conversa não encontrada', 404);
    return conversa;
};

const renomearConversa = async (usuarioId, conversaId, titulo) => {
    await buscarConversa(usuarioId, conversaId);
    const conversa = await prisma.conversaChat.update({
        where: { id: conversaId },
        data: { titulo: String(titulo).trim().slice(0, TITULO_MAX) },
    });
    return mapConversa(conversa);
};

const excluirConversa = async (usuarioId, conversaId) => {
    await buscarConversa(usuarioId, conversaId);
    await prisma.conversaChat.delete({ where: { id: conversaId } });
};

const listarMensagens = async (usuarioId, conversaId) => {
    await buscarConversa(usuarioId, conversaId);
    const mensagens = await prisma.mensagemChat.findMany({
        where: { usuarioId, conversaId },
        // orderBy: { criadoEm: 'asc' }, // DEV-1-12: escondia as mensagens mais novas
        orderBy: { criadoEm: 'desc' },
        take: LIMITE_MENSAGENS_LISTADAS,
    });
    return [...mensagens].reverse().map(mapMensagem);
};

/** Últimas `limite` mensagens da conversa, da mais antiga para a mais nova (o que a IA recebe). */
const ultimasMensagens = async (usuarioId, conversaId, limite = 10) => {
    const mensagens = await prisma.mensagemChat.findMany({
        where: { usuarioId, conversaId },
        orderBy: { criadoEm: 'desc' },
        take: limite,
        select: { papel: true, conteudo: true },
    });
    return mensagens.reverse();
};

/** Grava a mensagem e leva a conversa para o topo da lista (renova os 30 dias, RN-130). */
const registrarMensagem = async (usuarioId, conversaId, { papel, conteudo, metadados = null }) => {
    const mensagem = await prisma.mensagemChat.create({
        data: { usuarioId, conversaId, papel, conteudo, ...(metadados ? { metadados } : {}) },
    });
    await prisma.conversaChat.update({ where: { id: conversaId }, data: { atualizadoEm: new Date() } });
    return mensagem;
};

const buscarMensagemDoAssistente = async (usuarioId, conversaId, mensagemId) => {
    const mensagem = await prisma.mensagemChat.findFirst({
        where: { id: String(mensagemId), usuarioId, conversaId: String(conversaId), papel: 'assistant' },
    });
    if (!mensagem) throw new AppError('Mensagem não encontrada', 404);
    return mensagem;
};

const atualizarMetadados = (mensagemId, metadados) =>
    prisma.mensagemChat.update({ where: { id: mensagemId }, data: { metadados } });

/** Troca os metadados só se ninguém os alterou desde a leitura. */
const reservarMetadados = async (mensagemId, anteriores, novos) => {
    const { count } = await prisma.mensagemChat.updateMany({
        where: { id: mensagemId, metadados: { equals: anteriores ?? Prisma.DbNull } },
        data: { metadados: novos },
    });
    return count === 1;
};

module.exports = {
    listarConversas,
    criarConversa,
    buscarConversa,
    renomearConversa,
    excluirConversa,
    listarMensagens,
    ultimasMensagens,
    registrarMensagem,
    buscarMensagemDoAssistente,
    atualizarMetadados,
    reservarMetadados,
    tituloDaMensagem,
    LIMITE_CONVERSAS,
    TITULO_PADRAO,
};
