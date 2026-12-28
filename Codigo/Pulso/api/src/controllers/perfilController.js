const perfilService = require('../services/perfilService');
const preferenciasService = require('../services/preferenciasService');
const exportarDadosService = require('../services/exportarDadosService');
const googleLinkService = require('../services/googleLinkService');
const { setAuthCookies, clearAuthCookies, getRefreshTokenFromRequest } = require('../utils/authCookies');
const { signAccessToken } = require('../utils/tokenUtils');

const responder = (acao) => async (req, res, next) => {
    try {
        await acao(req, res);
    } catch (error) {
        next(error);
    }
};

const sessaoAtual = (req) => getRefreshTokenFromRequest(req);

const obter = responder(async (req, res) => {
    res.json({ perfil: await perfilService.obterPerfil(req.user.id) });
});

const atualizar = responder(async (req, res) => {
    const perfil = await perfilService.atualizarPerfil(req.user.id, req.body);
    // O nome vai dentro do access token: emite outro para não ficar o antigo até expirar. Só com a
    // sessão ainda ativa, senão um aparelho desconectado se renovaria para sempre por aqui.
    if (await perfilService.sessaoEstaAtiva(req.user.id, sessaoAtual(req))) {
        setAuthCookies(res, { accessToken: signAccessToken(perfil) });
    }
    res.json({ perfil });
});

const trocarFoto = responder(async (req, res) => {
    res.json({ perfil: await perfilService.trocarFoto(req.user.id, req.file) });
});

const removerFoto = responder(async (req, res) => {
    res.json({ perfil: await perfilService.removerFoto(req.user.id) });
});

const trocarSenha = responder(async (req, res) => {
    await perfilService.trocarSenha(req.user.id, req.body, sessaoAtual(req));
    res.json({ message: 'Senha alterada com sucesso.' });
});

const definirSenha = responder(async (req, res) => {
    res.json({ perfil: await perfilService.definirSenha(req.user.id, req.body) });
});

const listarSessoes = responder(async (req, res) => {
    res.json({ sessoes: await perfilService.listarSessoes(req.user.id, sessaoAtual(req)) });
});

const encerrarSessao = responder(async (req, res) => {
    await perfilService.encerrarSessao(req.user.id, req.params.id, sessaoAtual(req));
    res.status(204).end();
});

const encerrarOutrasSessoes = responder(async (req, res) => {
    await perfilService.encerrarOutrasSessoes(req.user.id, sessaoAtual(req));
    res.status(204).end();
});

const obterUrlGoogle = responder(async (req, res) => {
    res.json(await googleLinkService.obterUrl(req.user.id, req.body));
});

const confirmarGoogle = responder(async (req, res) => {
    res.json({ perfil: await googleLinkService.confirmar(req.user.id, req.body) });
});

const desconectarGoogle = responder(async (req, res) => {
    res.json({ perfil: await googleLinkService.desconectar(req.user.id, req.body) });
});

const obterReceitas = responder(async (req, res) => {
    res.json({ receitas: await perfilService.obterReceitas(req.user.id) });
});

const atualizarReceitas = responder(async (req, res) => {
    res.json({ receitas: await perfilService.atualizarReceitas(req.user.id, req.body) });
});

const obterPreferencias = responder(async (req, res) => {
    res.json({ preferencias: await preferenciasService.obter(req.user.id) });
});

const atualizarPreferencias = responder(async (req, res) => {
    res.json({ preferencias: await preferenciasService.atualizar(req.user.id, req.body) });
});

const exportarDados = responder(async (req, res) => {
    const dados = await exportarDadosService.exportar(req.user.id);
    res.setHeader('Content-Disposition', 'attachment; filename="meus-dados-pulso.json"');
    res.setHeader('Cache-Control', 'no-store');
    res.type('application/json').send(JSON.stringify(dados, null, 2));
});

const excluirConta = responder(async (req, res) => {
    await perfilService.excluirConta(req.user.id, req.body);
    clearAuthCookies(res);
    res.status(204).end();
});

module.exports = {
    obter,
    atualizar,
    trocarFoto,
    removerFoto,
    trocarSenha,
    definirSenha,
    listarSessoes,
    encerrarSessao,
    encerrarOutrasSessoes,
    obterUrlGoogle,
    confirmarGoogle,
    desconectarGoogle,
    obterReceitas,
    atualizarReceitas,
    excluirConta,
    obterPreferencias,
    atualizarPreferencias,
    exportarDados,
};
