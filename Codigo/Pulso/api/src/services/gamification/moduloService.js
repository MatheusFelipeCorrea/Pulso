const prisma = require('../../config/database');

/**
 * Módulo opcional (RN-109/110). Sem linha de configuração vale o padrão do schema: ligado.
 */
const gamificacaoAtiva = async (usuarioId) => {
    const config = await prisma.configuracaoUsuario.findUnique({
        where: { usuarioId },
        select: { gamificacaoAtiva: true },
    });
    return config?.gamificacaoAtiva ?? true;
};

/**
 * Liga ou desliga a gamificação. Ao religar, o streak recomeça do zero; XP, elo, conquistas
 * e histórico ficam intactos (RN-110).
 */
const definirAtiva = async (usuarioId, ativa) => {
    const anterior = await gamificacaoAtiva(usuarioId);

    await prisma.configuracaoUsuario.upsert({
        where: { usuarioId },
        create: { usuarioId, gamificacaoAtiva: ativa },
        update: { gamificacaoAtiva: ativa },
    });

    if (ativa && !anterior) {
        await prisma.sequencia.updateMany({
            where: { usuarioId },
            data: { sequenciaAtual: 0, ultimoDiaAtivo: null },
        });
    }

    return { ativa };
};

module.exports = {
    gamificacaoAtiva,
    definirAtiva,
};
