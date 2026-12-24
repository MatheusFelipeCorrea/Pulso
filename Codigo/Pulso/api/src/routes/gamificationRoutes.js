const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const gamificationController = require('../controllers/gamificationController');
const {
    historicoSchema,
    desafiosSchema,
    rankingSchema,
    preferenciasSchema,
    respostaQuizSchema,
} = require('../schemas/gamificationSchemas');

const router = express.Router();

router.use(authMiddleware);

router.get('/resumo', gamificationController.obterResumo);
router.get('/historico', validateMiddleware(historicoSchema), gamificationController.listarHistorico);
router.get('/conquistas', gamificationController.listarConquistas);
router.get('/desafios', validateMiddleware(desafiosSchema), gamificationController.listarDesafios);
router.get('/ranking', validateMiddleware(rankingSchema), gamificationController.obterRanking);
router.get('/quiz/hoje', gamificationController.obterQuizDeHoje);
router.post('/quiz/hoje/respostas', validateMiddleware(respostaQuizSchema), gamificationController.responderQuiz);
router.get('/preferencias', gamificationController.obterPreferencias);
router.patch(
    '/preferencias',
    validateMiddleware(preferenciasSchema),
    gamificationController.atualizarPreferencias
);

module.exports = router;
