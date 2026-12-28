const weeklyReviewService = require('../services/weeklyReviewService');

const responder = (acao) => async (req, res, next) => {
    try {
        res.status(200).json(await acao(req));
    } catch (error) {
        next(error);
    }
};

module.exports = {
    obter: responder((req) => weeklyReviewService.obterRevisao(req.user.id)),
    confirmar: responder((req) => weeklyReviewService.confirmar(req.user.id, req.body)),
    concluir: responder((req) => weeklyReviewService.concluir(req.user.id, req.body)),
};
