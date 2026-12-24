const chatbotService = require('../services/chatbot/chatbotService');
const chatConversationService = require('../services/chatbot/chatConversationService');
const quickAddService = require('../services/chatbot/quickAddService');
const chatActionService = require('../services/chatbot/chatActionService');
const { mapConversa } = require('../services/chatbot/chatMessageMapper');

// Todo método usa SOMENTE `req.user.id` (do token): nenhum id de usuário vem do corpo ou da URL.

const listarConversas = async (req, res, next) => {
    try {
        res.status(200).json({ conversas: await chatConversationService.listarConversas(req.user.id) });
    } catch (error) {
        next(error);
    }
};

const criarConversa = async (req, res, next) => {
    try {
        res.status(201).json(await chatConversationService.criarConversa(req.user.id, req.body.titulo));
    } catch (error) {
        next(error);
    }
};

const renomearConversa = async (req, res, next) => {
    try {
        res.status(200).json(await chatConversationService.renomearConversa(req.user.id, req.params.id, req.body.titulo));
    } catch (error) {
        next(error);
    }
};

const excluirConversa = async (req, res, next) => {
    try {
        await chatConversationService.excluirConversa(req.user.id, req.params.id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

const listarMensagens = async (req, res, next) => {
    try {
        const conversa = await chatConversationService.buscarConversa(req.user.id, req.params.id);
        const mensagens = await chatConversationService.listarMensagens(req.user.id, req.params.id);
        res.status(200).json({ conversa: mapConversa(conversa), mensagens });
    } catch (error) {
        next(error);
    }
};

const enviarMensagem = async (req, res, next) => {
    try {
        res.status(201).json(await chatbotService.responder(req.user.id, req.body));
    } catch (error) {
        next(error);
    }
};

const enviarCupom = async (req, res, next) => {
    try {
        const conversaId = typeof req.body?.conversaId === 'string' && req.body.conversaId ? req.body.conversaId : undefined;
        res.status(201).json(await chatbotService.responderComCupom(req.user.id, { conversaId, arquivo: req.file }));
    } catch (error) {
        next(error);
    }
};

const confirmarLancamentos = async (req, res, next) => {
    try {
        res.status(200).json(await quickAddService.confirmarPrevias(req.user.id, req.body));
    } catch (error) {
        next(error);
    }
};

const desfazerLancamentos = async (req, res, next) => {
    try {
        res.status(200).json(await quickAddService.desfazerUltimoLote(req.user.id, req.body));
    } catch (error) {
        next(error);
    }
};

const confirmarAcao = async (req, res, next) => {
    try {
        res.status(200).json(await chatActionService.confirmarAcao(req.user.id, req.body));
    } catch (error) {
        next(error);
    }
};

const descartar = async (req, res, next) => {
    try {
        res.status(200).json(await quickAddService.descartarPrevias(req.user.id, req.body));
    } catch (error) {
        next(error);
    }
};

const listarAtalhos = async (req, res, next) => {
    try {
        res.status(200).json({ atalhos: await chatbotService.listarAtalhos(req.user.id) });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    listarConversas,
    criarConversa,
    renomearConversa,
    excluirConversa,
    listarMensagens,
    enviarMensagem,
    enviarCupom,
    confirmarLancamentos,
    desfazerLancamentos,
    confirmarAcao,
    descartar,
    listarAtalhos,
};
