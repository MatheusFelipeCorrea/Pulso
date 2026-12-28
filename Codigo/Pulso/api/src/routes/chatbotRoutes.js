const express = require('express');
const chatbotController = require('../controllers/chatbotController');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { chatbotMessageRateLimit, chatbotReceiptRateLimit, chatbotActionRateLimit } = require('../middlewares/chatbotRateLimit');
const { handleReceiptUpload } = require('../middlewares/chatbotReceiptUploadMiddleware');
const {
    idParamSchema,
    criarConversaSchema,
    renomearConversaSchema,
    enviarMensagemSchema,
    confirmarLancamentosSchema,
    mensagemAlvoSchema,
} = require('../schemas/chatbotSchemas');

const router = express.Router();

router.use(authMiddleware);

router.get('/conversas', chatbotController.listarConversas);
router.post('/conversas', validateMiddleware(criarConversaSchema), chatbotController.criarConversa);
router.get('/conversas/:id/mensagens', validateMiddleware(idParamSchema), chatbotController.listarMensagens);
router.patch('/conversas/:id', validateMiddleware(renomearConversaSchema), chatbotController.renomearConversa);
router.delete('/conversas/:id', validateMiddleware(idParamSchema), chatbotController.excluirConversa);

router.post('/mensagens', chatbotMessageRateLimit, validateMiddleware(enviarMensagemSchema), chatbotController.enviarMensagem);
router.post('/cupom', chatbotReceiptRateLimit, handleReceiptUpload, chatbotController.enviarCupom);

router.post('/lancamentos', chatbotActionRateLimit, validateMiddleware(confirmarLancamentosSchema), chatbotController.confirmarLancamentos);
router.post('/lancamentos/desfazer', chatbotActionRateLimit, validateMiddleware(mensagemAlvoSchema), chatbotController.desfazerLancamentos);
router.post('/acoes/confirmar', chatbotActionRateLimit, validateMiddleware(mensagemAlvoSchema), chatbotController.confirmarAcao);
router.post('/acoes/descartar', chatbotActionRateLimit, validateMiddleware(mensagemAlvoSchema), chatbotController.descartar);

router.get('/atalhos', chatbotActionRateLimit, chatbotController.listarAtalhos);

module.exports = router;
