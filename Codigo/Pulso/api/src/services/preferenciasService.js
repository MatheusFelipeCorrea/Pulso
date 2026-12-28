const prisma = require('../config/database');
const { CATEGORIAS } = require('../constants/notificationCategories');

const formatar = (config) => {
    const desativadas = config?.notificacoesDesativadas ?? [];
    return {
        notificacoes: Object.fromEntries(
            Object.keys(CATEGORIAS).map((categoria) => [categoria, !desativadas.includes(categoria)])
        ),
        participaRanking: config?.participaRanking ?? true,
    };
};

const obter = async (usuarioId) =>
    formatar(await prisma.configuracaoUsuario.findUnique({ where: { usuarioId } }));

/** `notificacoes` pode vir parcial: só as categorias informadas mudam. */
const atualizar = async (usuarioId, { notificacoes, participaRanking }) => {
    const atual = await prisma.configuracaoUsuario.findUnique({ where: { usuarioId } });
    const dados = {};

    if (notificacoes) {
        const desativadas = new Set(atual?.notificacoesDesativadas ?? []);
        for (const [categoria, ligada] of Object.entries(notificacoes)) {
            if (ligada) desativadas.delete(categoria);
            else desativadas.add(categoria);
        }
        dados.notificacoesDesativadas = [...desativadas];
    }
    if (participaRanking !== undefined) dados.participaRanking = participaRanking;

    return formatar(
        await prisma.configuracaoUsuario.upsert({
            where: { usuarioId },
            create: { usuarioId, ...dados },
            update: dados,
        })
    );
};

module.exports = { obter, atualizar };
