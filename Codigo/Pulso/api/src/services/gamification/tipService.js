const prisma = require('../../config/database');
const { TEMAS } = require('../../../prisma/seeds/quizQuestions');
const conteudoQuizService = require('./conteudoQuizService');
const perfilQuizService = require('./perfilQuizService');
const { criarRng } = require('./rng');
const { hojeSp } = require('./diaSaoPaulo');

/**
 * Dica do dia (PULSO-TASK-266). Entre as dicas gerais e as que combinam com o perfil do usuário
 * (mesmas tags do quiz), cada usuário tem uma ordem própria e fixa; a dica de cada dia é a próxima
 * da fila. Assim não precisa guardar histórico: com 30+ dicas elegíveis nada repete em 30 dias.
 */

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const LIMITE_CACHE = 5000;

// Perfil custa ~11 consultas: a dica de um usuário no dia é calculada uma vez por processo.
const cache = new Map();

const numeroDoDia = (dia) => Math.floor(Date.parse(`${dia}T12:00:00.000Z`) / MS_POR_DIA);

const embaralhar = (lista, rng) => {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
};

/** Dica de hoje, ou `null` se o banco de dicas estiver vazio. */
const obterDicaDoDia = async (usuarioId, { hoje = hojeSp() } = {}) => {
    const guardada = cache.get(usuarioId);
    if (guardada?.dia === hoje) return guardada.dica;

    await conteudoQuizService.garantirConteudo();
    const [dicas, perfil] = await Promise.all([
        prisma.dicaFinanceira.findMany({
            where: { ativa: true },
            select: { codigo: true, tema: true, tags: true, texto: true },
            orderBy: { codigo: 'asc' },
        }),
        perfilQuizService.montarPerfil(usuarioId, hoje),
    ]);

    const tags = new Set(perfil.tags);
    const elegiveis = dicas.filter((d) => !d.tags.length || d.tags.some((t) => tags.has(t)));
    const fila = embaralhar(elegiveis.length ? elegiveis : dicas, criarRng(`${usuarioId}:dicas`));

    const escolhida = fila.length ? fila[numeroDoDia(hoje) % fila.length] : null;
    const dica = escolhida
        ? { codigo: escolhida.codigo, tema: escolhida.tema, temaLabel: TEMAS[escolhida.tema] ?? escolhida.tema, texto: escolhida.texto }
        : null;

    if (cache.size >= LIMITE_CACHE) cache.clear();
    cache.set(usuarioId, { dia: hoje, dica });
    return dica;
};

const limparCache = () => cache.clear();

module.exports = {
    obterDicaDoDia,
    limparCache,
};
