const express = require('express');
const insightController = require('../controllers/insightController');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { insightsRegenerateRateLimit } = require('../middlewares/insightsRateLimit');
const { obterPainelSchema, regenerarSchema, scoreSchema, sugestaoSchema } = require('../schemas/insightSchemas');

const router = express.Router();

router.get('/', authMiddleware, validateMiddleware(obterPainelSchema), insightController.obterPainel);
router.get('/score', authMiddleware, validateMiddleware(scoreSchema), insightController.historicoScore);
router.post(
    '/regenerar',
    authMiddleware,
    insightsRegenerateRateLimit,
    validateMiddleware(regenerarSchema),
    insightController.regenerar
);
router.post('/sugestoes/aplicar', authMiddleware, validateMiddleware(sugestaoSchema), insightController.aplicarSugestao);
router.post('/sugestoes/dispensar', authMiddleware, validateMiddleware(sugestaoSchema), insightController.dispensarSugestao);

module.exports = router;
