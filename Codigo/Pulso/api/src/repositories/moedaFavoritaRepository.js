const prisma = require('../config/database');

const listarPorUsuario = async (usuarioId) =>
    prisma.moedaFavorita.findMany({
        where: { usuarioId },
        orderBy: { criadoEm: 'asc' },
    });

const criar = async (usuarioId, codigo) =>
    prisma.moedaFavorita.create({
        data: { usuarioId, codigo },
    });

const excluir = async (usuarioId, codigo) =>
    prisma.moedaFavorita.deleteMany({
        where: { usuarioId, codigo },
    });

const contarPorUsuario = async (usuarioId) =>
    prisma.moedaFavorita.count({
        where: { usuarioId },
    });

const MAX_TENTATIVAS_SERIALIZACAO = 3;

// PULSO-TASK-216 (BUG-15d): contagem e criação na mesma transação Serializable para que
// requisições simultâneas não ultrapassem o limite. Conflito de serialização (P2034) é
// repetido para que adições legítimas concorrentes (abaixo do limite) não falhem.
const criarComLimite = async (usuarioId, codigo, limite) => {
    for (let tentativa = 1; ; tentativa += 1) {
        try {
            return await prisma.$transaction(
                async (tx) => {
                    const total = await tx.moedaFavorita.count({ where: { usuarioId } });
                    if (total >= limite) {
                        const error = new Error('FAVORITE_LIMIT_REACHED');
                        error.code = 'FAVORITE_LIMIT_REACHED';
                        throw error;
                    }
                    return tx.moedaFavorita.create({ data: { usuarioId, codigo } });
                },
                { isolationLevel: 'Serializable' }
            );
        } catch (error) {
            if (error?.code === 'P2034' && tentativa < MAX_TENTATIVAS_SERIALIZACAO) continue;
            throw error;
        }
    }
};

module.exports = {
    listarPorUsuario,
    criar,
    excluir,
    contarPorUsuario,
    criarComLimite,
};
