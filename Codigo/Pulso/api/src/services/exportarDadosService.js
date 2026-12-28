const prisma = require('../config/database');
const AppError = require('../utils/appError');

/** Relações que vão no arquivo (LGPD, art. 18). Sessões e tokens ficam de fora. */
const INCLUIR = {
    configuracoes: true,
    transacoes: { include: { tags: { include: { tag: true } } } },
    categorias: true,
    tags: true,
    metas: { include: { aportes: true } },
    viagens: { include: { despesas: true, observacoes: true } },
    lembretes: true,
    vendasVt: true,
    usosVt: true,
    sequencia: true,
    conquistasUsuario: true,
    eventosXp: true,
    moedasFavoritas: true,
    desafiosMensais: true,
    diasAtivos: true,
    quizzesDiarios: true,
    conversasChat: true,
    mensagensChat: true,
    historicoScore: true,
    insightsMensais: true,
    insightsAcoes: true,
    membrosGrupo: { include: { grupo: { select: { nome: true, descricao: true } } } },
    aportesGrupo: true,
    despesasViagemGrupo: true,
    mensagensChatGrupo: true,
    orcamentos: true,
    notificacoes: true,
    dividas: { include: { pagamentos: true } },
    divisoes: { include: { participantes: true } },
    itensPlanejamentoCompra: true,
    regrasCategorizacao: true,
};

const CAMPOS_SECRETOS = [
    'senhaHash',
    'googleId',
    'tokenVerificacaoEmail',
    'tokenVerificacaoExpira',
    'tokenResetSenha',
    'tokenResetExpira',
];

const exportar = async (usuarioId) => {
    const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId }, include: INCLUIR });
    if (!usuario) throw new AppError('Usuário não encontrado.', 404);

    const dados = { ...usuario };
    for (const campo of CAMPOS_SECRETOS) delete dados[campo];
    if (dados.configuracoes) {
        const { tokensGoogle: _tokens, googleCalendarId: _agenda, ...configuracoes } = dados.configuracoes;
        dados.configuracoes = configuracoes;
    }

    return { geradoEm: new Date().toISOString(), ...dados };
};

module.exports = { exportar, INCLUIR };
