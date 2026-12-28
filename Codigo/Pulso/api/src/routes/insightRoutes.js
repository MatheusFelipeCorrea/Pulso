const express = require('express');
const insightController = require('../controllers/insightController');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { insightsRegenerateRateLimit, insightsRateLimit } = require('../middlewares/insightsRateLimit');
const { obterPainelSchema, regenerarSchema, scoreSchema, sugestaoSchema } = require('../schemas/insightSchemas');

const router = express.Router();

router.get('/', authMiddleware, insightsRateLimit, validateMiddleware(obterPainelSchema), insightController.obterPainel);
router.get('/score', authMiddleware, validateMiddleware(scoreSchema), insightController.historicoScore);
router.post(
    '/regenerar',
    authMiddleware,
    insightsRegenerateRateLimit,
    validateMiddleware(regenerarSchema),
    insightController.regenerar
);
router.post('/sugestoes/aplicar', authMiddleware, insightsRateLimit, validateMiddleware(sugestaoSchema), insightController.aplicarSugestao);
router.post('/sugestoes/dispensar', authMiddleware, insightsRateLimit, validateMiddleware(sugestaoSchema), insightController.dispensarSugestao);

module.exports = router;
