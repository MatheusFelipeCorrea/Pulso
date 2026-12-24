const insightPanelService = require('../services/insights/insightPanelService');
const insightActionService = require('../services/insights/insightActionService');
const insightScoreService = require('../services/insights/insightScoreService');

const obterPainel = async (req, res, next) => {
    try {
        res.status(200).json(await insightPanelService.obterPainel(req.user.id, req.query.mes));
    } catch (error) {
        next(error);
    }
};

const regenerar = async (req, res, next) => {
    try {
        res.status(200).json(await insightPanelService.regenerarPainel(req.user.id, req.body.mes));
    } catch (error) {
        next(error);
    }
};

const historicoScore = async (req, res, next) => {
    try {
        const pontos = await insightScoreService.historicoDoScore(req.user.id, req.query.dias);
        res.status(200).json({ pontos });
    } catch (error) {
        next(error);
    }
};

const aplicarSugestao = async (req, res, next) => {
    try {
        res.status(200).json(await insightActionService.aplicarSugestao(req.user.id, req.body));
    } catch (error) {
        next(error);
    }
};

const dispensarSugestao = async (req, res, next) => {
    try {
        res.status(200).json(await insightActionService.dispensarSugestao(req.user.id, req.body));
    } catch (error) {
        next(error);
    }
};

module.exports = { obterPainel, regenerar, historicoScore, aplicarSugestao, dispensarSugestao };
