const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const reportController = require('../controllers/reportController');
const { reportExportRateLimit } = require('../middlewares/reportExportRateLimit');
const { relatorioPeriodoSchema, relatorioCategoriaSchema } = require('../schemas/reportSchemas');

const router = express.Router();

router.use(authMiddleware);

router.get('/resumo', validateMiddleware(relatorioPeriodoSchema), reportController.obterResumo);
router.get(
    '/categorias/:categoriaId',
    validateMiddleware(relatorioCategoriaSchema),
    reportController.obterAnaliseCategoria
);
router.get(
    '/transacoes',
    reportExportRateLimit,
    validateMiddleware(relatorioPeriodoSchema),
    reportController.listarTransacoesExportacao
);

module.exports = router;
