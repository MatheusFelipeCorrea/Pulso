const express = require('express');
const weeklyReviewController = require('../controllers/weeklyReviewController');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { confirmarSchema, concluirSchema } = require('../schemas/weeklyReviewSchemas');

const router = express.Router();

router.get('/', authMiddleware, weeklyReviewController.obter);
router.post('/confirmar', authMiddleware, validateMiddleware(confirmarSchema), weeklyReviewController.confirmar);
router.post('/concluir', authMiddleware, validateMiddleware(concluirSchema), weeklyReviewController.concluir);

module.exports = router;
