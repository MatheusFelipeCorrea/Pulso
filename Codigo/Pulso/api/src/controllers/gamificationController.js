const resumoService = require('../services/gamification/resumoService');
const conquistasService = require('../services/gamification/conquistasService');
const quizService = require('../services/gamification/quizService');
const challengeService = require('../services/gamification/challengeService');
const rankingService = require('../services/gamification/rankingService');

const obterRanking = async (req, res, next) => {
    try {
        const data = await rankingService.obterRanking(req.user.id, { periodo: req.query.periodo });
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const obterQuizDeHoje = async (req, res, next) => {
    try {
        const data = await quizService.obterQuizDeHoje(req.user.id);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const responderQuiz = async (req, res, next) => {
    try {
        const data = await quizService.responder(req.user.id, req.body);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const listarDesafios = async (req, res, next) => {
    try {
        const data = await challengeService.listarHistorico(req.user.id, { limite: req.query.limite });
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const listarConquistas = async (req, res, next) => {
    try {
        const data = await conquistasService.listarConquistas(req.user.id);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const obterResumo = async (req, res, next) => {
    try {
        const data = await resumoService.obterResumo(req.user.id);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const listarHistorico = async (req, res, next) => {
    try {
        const data = await resumoService.listarHistorico(req.user.id, req.query);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const obterPreferencias = async (req, res, next) => {
    try {
        const data = await resumoService.obterPreferencias(req.user.id);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const atualizarPreferencias = async (req, res, next) => {
    try {
        const data = await resumoService.atualizarPreferencias(req.user.id, req.body);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    obterRanking,
    obterResumo,
    listarHistorico,
    obterPreferencias,
    atualizarPreferencias,
    listarConquistas,
    obterQuizDeHoje,
    responderQuiz,
    listarDesafios,
};
