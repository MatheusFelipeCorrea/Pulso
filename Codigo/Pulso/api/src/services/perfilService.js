const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const AppError = require('../utils/appError');
const logger = require('../utils/logger');
const { decryptTokens } = require('../utils/googleTokenCrypto');
const { createOAuthClient } = require('../utils/googleOAuth');
const { hashToken } = require('../utils/tokenUtils');
const { descreverAparelho } = require('../utils/sessaoUtils');
const authRepository = require('../repositories/authRepository');
const avatarStorage = require('./avatarStorageService');
const { emitEventSafely, EVENT_QUEUES } = require('../messaging/events');
const { disconnectUserSockets } = require('../realtime/emitters');

const SALT_ROUNDS = 12;
const CONFIRMACAO_EXCLUSAO = 'EXCLUIR';

const buscarUsuario = async (usuarioId) => {
    const usuario = await authRepository.findById(usuarioId);
    if (!usuario) throw new AppError('Usuário não encontrado.', 404);
    return usuario;
};

const conferirSenha = async (usuario, senha) => {
    const confere = Boolean(senha) && (await bcrypt.compare(senha, usuario.senhaHash));
    // 400, e não 401: o 401 faria o app tentar renovar a sessão e repetir o pedido
    if (!confere) throw new AppError('Senha atual incorreta.', 400);
};

const avisarSenhaAlterada = (email) =>
    emitEventSafely(EVENT_QUEUES.EMAIL, { template: 'password-changed', email });

const sessoesAtivas = (usuarioId) =>
    prisma.tokenRenovacao.findMany({
        where: { usuarioId, revogado: false, expiraEm: { gt: new Date() } },
        orderBy: { criadoEm: 'desc' },
    });

const formatarPerfil = (usuario, totalSessoes) => ({
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    telefone: usuario.telefone ?? null,
    urlAvatar: usuario.urlAvatar ?? null,
    modoUso: usuario.configuracoes?.modoUso ?? 'CLT',
    membroDesde: usuario.criadoEm,
    temSenha: Boolean(usuario.senhaHash),
    googleConectado: Boolean(usuario.googleId),
    senhaAlteradaEm: usuario.senhaAlteradaEm ?? null,
    sessoesAtivas: totalSessoes,
});

const obterPerfil = async (usuarioId) => {
    const usuario = await buscarUsuario(usuarioId);
    const sessoes = await sessoesAtivas(usuarioId);
    return formatarPerfil(usuario, sessoes.length);
};

const atualizarPerfil = async (usuarioId, { nome, telefone, modoUso }) => {
    const dados = {};
    if (nome !== undefined) dados.nome = nome;
    if (telefone !== undefined) dados.telefone = telefone || null;
    if (modoUso !== undefined) {
        dados.configuracoes = { upsert: { create: { modoUso }, update: { modoUso } } };
    }

    await authRepository.updateUser(usuarioId, dados);
    return obterPerfil(usuarioId);
};

const trocarFoto = async (usuarioId, file) => {
    const usuario = await buscarUsuario(usuarioId);
    const urlAvatar = await avatarStorage.salvar(usuarioId, file);
    await authRepository.updateUser(usuarioId, { urlAvatar });
    await avatarStorage.remover(usuario.urlAvatar);
    return obterPerfil(usuarioId);
};

const removerFoto = async (usuarioId) => {
    const usuario = await buscarUsuario(usuarioId);
    await authRepository.updateUser(usuarioId, { urlAvatar: null });
    await avatarStorage.remover(usuario.urlAvatar);
    return obterPerfil(usuarioId);
};

/* Sessões */

const idDaSessao = (token) => token.sessaoId || token.id;

const sessaoEstaAtiva = async (usuarioId, refreshToken) =>
    Boolean(refreshToken) &&
    (await sessoesAtivas(usuarioId)).some((token) => token.token === hashToken(refreshToken));

/**
 * Encerrar apaga o token em vez de marcá-lo como revogado: um token revogado que reaparece é
 * tratado como roubado e derruba todas as sessões, inclusive a de quem pediu o encerramento.
 */
const apagarSessoesExceto = (usuarioId, refreshTokenAtual) =>
    prisma.tokenRenovacao.deleteMany({
        where: { usuarioId, ...(refreshTokenAtual ? { token: { not: hashToken(refreshTokenAtual) } } : {}) },
    });

const listarSessoes = async (usuarioId, refreshTokenAtual) => {
    const tokens = await sessoesAtivas(usuarioId);
    const hashAtual = refreshTokenAtual ? hashToken(refreshTokenAtual) : null;

    return tokens
        .map((token) => ({
            id: idDaSessao(token),
            atual: token.token === hashAtual,
            ...descreverAparelho(token.userAgent),
            ip: token.ipMascarado ?? null,
            ultimoAcesso: token.criadoEm,
        }))
        .sort((a, b) => Number(b.atual) - Number(a.atual));
};

const encerrarSessao = async (usuarioId, sessaoId, refreshTokenAtual) => {
    const tokens = await sessoesAtivas(usuarioId);
    const alvo = tokens.find((token) => idDaSessao(token) === sessaoId);

    if (!alvo) throw new AppError('Sessão não encontrada.', 404);
    if (refreshTokenAtual && alvo.token === hashToken(refreshTokenAtual)) {
        throw new AppError('Para encerrar esta sessão, use "Sair".', 400);
    }

    await prisma.tokenRenovacao.deleteMany({
        where: { usuarioId, OR: [{ id: alvo.id }, ...(alvo.sessaoId ? [{ sessaoId }] : [])] },
    });
    disconnectUserSockets(usuarioId);
};

const encerrarOutrasSessoes = async (usuarioId, refreshTokenAtual) => {
    if (!refreshTokenAtual) throw new AppError('Sessão atual não identificada.', 400);
    await apagarSessoesExceto(usuarioId, refreshTokenAtual);
    disconnectUserSockets(usuarioId);
};

/* Senha */

const trocarSenha = async (usuarioId, { senhaAtual, novaSenha }, refreshTokenAtual) => {
    const usuario = await buscarUsuario(usuarioId);
    if (!usuario.senhaHash) {
        throw new AppError('Sua conta ainda não tem senha. Defina uma primeiro.', 400);
    }
    await conferirSenha(usuario, senhaAtual);
    if (senhaAtual === novaSenha) {
        throw new AppError('A nova senha precisa ser diferente da atual.', 400);
    }

    await authRepository.updateUser(usuarioId, {
        senhaHash: await bcrypt.hash(novaSenha, SALT_ROUNDS),
        senhaAlteradaEm: new Date(),
        tokenResetSenha: null,
        tokenResetExpira: null,
    });
    await apagarSessoesExceto(usuarioId, refreshTokenAtual);
    disconnectUserSockets(usuarioId);
    await avisarSenhaAlterada(usuario.email);
};

const definirSenha = async (usuarioId, { novaSenha }) => {
    const usuario = await buscarUsuario(usuarioId);
    if (usuario.senhaHash) throw new AppError('Sua conta já tem uma senha.', 409);

    await authRepository.updateUser(usuarioId, {
        senhaHash: await bcrypt.hash(novaSenha, SALT_ROUNDS),
        senhaAlteradaEm: new Date(),
    });
    await avisarSenhaAlterada(usuario.email);
    return obterPerfil(usuarioId);
};

/* Receitas fixas */

const CAMPOS_VALOR = ['valorSalario', 'valorVa', 'valorVr', 'valorVt'];
const CAMPOS_DIA = ['diaSalario', 'diaVa', 'diaVr', 'diaVt'];

const formatarReceitas = (config) => ({
    modoUso: config?.modoUso ?? 'CLT',
    vtHabilitado: config?.vtHabilitado ?? null,
    valorPadraoPassagem: config?.valorPadraoPassagem == null ? null : Number(config.valorPadraoPassagem),
    ...Object.fromEntries(CAMPOS_VALOR.map((campo) => [campo, Number(config?.[campo] ?? 0)])),
    ...Object.fromEntries(CAMPOS_DIA.map((campo) => [campo, config?.[campo] ?? 5])),
});

const obterReceitas = async (usuarioId) =>
    formatarReceitas(await prisma.configuracaoUsuario.findUnique({ where: { usuarioId } }));

const atualizarReceitas = async (usuarioId, dados) => {
    const config = await prisma.configuracaoUsuario.upsert({
        where: { usuarioId },
        create: { usuarioId, ...dados },
        update: dados,
    });
    return formatarReceitas(config);
};

/* Exclusão da conta */

/**
 * Antes de apagar o usuário, passa adiante os grupos em que há outras pessoas. Sem isso a cascata
 * do banco levaria junto os grupos que ele criou.
 */
const transferirGrupos = async (tx, usuarioId) => {
    const grupos = await tx.grupo.findMany({
        where: { OR: [{ criadorId: usuarioId }, { membros: { some: { usuarioId } } }] },
        include: { membros: { orderBy: { entrouEm: 'asc' } } },
    });

    for (const grupo of grupos) {
        const outros = grupo.membros.filter((membro) => membro.usuarioId !== usuarioId);
        if (outros.length === 0) {
            await tx.grupo.delete({ where: { id: grupo.id } });
            continue;
        }

        const sucessor = outros.find((membro) => membro.papel === 'ADMIN') ?? outros[0];
        if (sucessor.papel !== 'ADMIN') {
            await tx.membroGrupo.update({ where: { id: sucessor.id }, data: { papel: 'ADMIN' } });
        }
        if (grupo.criadorId === usuarioId) {
            await tx.grupo.update({ where: { id: grupo.id }, data: { criadorId: sucessor.usuarioId } });
        }
    }
};

/** A cascata apagaria os aportes sem mexer no total gravado na meta do grupo. */
const retirarAportesDeGrupo = async (tx, usuarioId) => {
    const aportes = await tx.aporteMetaGrupo.findMany({ where: { usuarioId }, select: { metaGrupoId: true } });
    if (aportes.length === 0) return;

    await tx.aporteMetaGrupo.deleteMany({ where: { usuarioId } });

    for (const id of new Set(aportes.map((aporte) => aporte.metaGrupoId))) {
        const meta = await tx.metaGrupo.findUnique({ where: { id } });
        if (!meta) continue; // o grupo era só dela e já foi apagado

        const { _sum } = await tx.aporteMetaGrupo.aggregate({ where: { metaGrupoId: id }, _sum: { valor: true } });
        const total = Number(_sum.valor ?? 0);
        const reabrir = meta.status === 'CONCLUIDA' && total < Number(meta.valorAlvo);

        await tx.metaGrupo.update({
            where: { id },
            data: { valorAtual: total, ...(reabrir ? { status: 'ATIVA', concluidaEm: null } : {}) },
        });
    }
};

const revogarAcessoGoogle = async (tokensGoogle) => {
    if (!tokensGoogle) return;

    try {
        const tokens = decryptTokens(tokensGoogle);
        const token = tokens?.refresh_token || tokens?.access_token;
        if (token) await createOAuthClient().revokeToken(token);
    } catch (error) {
        logger.warn(`Falha ao revogar o acesso ao Google na exclusão da conta: ${error.message}`);
    }
};

const excluirConta = async (usuarioId, { senha, confirmacao }) => {
    const usuario = await buscarUsuario(usuarioId);

    if (usuario.senhaHash) {
        await conferirSenha(usuario, senha);
    } else if (confirmacao !== CONFIRMACAO_EXCLUSAO) {
        throw new AppError(`Digite ${CONFIRMACAO_EXCLUSAO} para confirmar.`, 400);
    }

    await prisma.$transaction(async (tx) => {
        await transferirGrupos(tx, usuarioId);
        await retirarAportesDeGrupo(tx, usuarioId);
        await tx.usuario.delete({ where: { id: usuarioId } });
    });

    // Só depois de excluir: se a transação falhar, a conta continua inteira
    disconnectUserSockets(usuarioId);
    await avatarStorage.remover(usuario.urlAvatar);
    await revogarAcessoGoogle(usuario.configuracoes?.tokensGoogle);
};

module.exports = {
    CONFIRMACAO_EXCLUSAO,
    obterPerfil,
    atualizarPerfil,
    trocarFoto,
    removerFoto,
    listarSessoes,
    sessaoEstaAtiva,
    encerrarSessao,
    encerrarOutrasSessoes,
    trocarSenha,
    definirSenha,
    obterReceitas,
    atualizarReceitas,
    transferirGrupos,
    retirarAportesDeGrupo,
    excluirConta,
    conferirSenha,
    buscarUsuario,
};
