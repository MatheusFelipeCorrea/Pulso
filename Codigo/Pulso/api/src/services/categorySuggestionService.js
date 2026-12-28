const transactionRepository = require('../repositories/transactionRepository');
const { sugerirCategoriaId } = require('../utils/categorySuggestionUtils');
const { listarRegras, encontrarRegra } = require('./categoryLearningService');

/**
 * RF-141 — sugere a categoria mais provável para uma nova transação com base
 * no histórico de descrições semelhantes do próprio usuário (mesmo tipo).
 */
const sugerirCategoria = async (usuarioId, { tipo, descricao }) => {
    // RF-159: o que o usuário já corrigiu vale mais que a semelhança com o histórico
    const aprendida = encontrarRegra(descricao, tipo, await listarRegras(usuarioId));
    if (aprendida) return { categoriaId: aprendida };

    const historico = await transactionRepository.listarDescricoesPorTipo(usuarioId, tipo);
    const categoriaId = sugerirCategoriaId(descricao, historico);
    return { categoriaId };
};

module.exports = { sugerirCategoria };
