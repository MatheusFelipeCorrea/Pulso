const express = require('express');
const { rateLimit } = require('express-rate-limit');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { handleGrupoImageUpload } = require('../middlewares/grupoImageUploadMiddleware');
const controller = require('../controllers/perfilController');
const schemas = require('../schemas/perfilSchemas');

/** Ações que conferem a senha: limita tentativas por usuário, não só por IP. */
const limiteSensivel = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.user.id,
    message: { status: 'error', message: 'Muitas tentativas. Aguarde um minuto e tente novamente.' },
});

const router = express.Router();

router.use(authMiddleware);

router.get('/', controller.obter);
router.patch('/', validateMiddleware(schemas.atualizarPerfilSchema), controller.atualizar);
router.delete('/', limiteSensivel, validateMiddleware(schemas.excluirContaSchema), controller.excluirConta);

router.post('/foto', handleGrupoImageUpload, controller.trocarFoto);
router.delete('/foto', controller.removerFoto);

router.post('/senha', limiteSensivel, validateMiddleware(schemas.trocarSenhaSchema), controller.trocarSenha);
router.post('/senha/definir', limiteSensivel, validateMiddleware(schemas.definirSenhaSchema), controller.definirSenha);

router.get('/sessoes', controller.listarSessoes);
router.delete('/sessoes', controller.encerrarOutrasSessoes);
router.delete('/sessoes/:id', controller.encerrarSessao);

router.post('/google/url', limiteSensivel, validateMiddleware(schemas.senhaAtualSchema), controller.obterUrlGoogle);
router.post('/google/confirmar', validateMiddleware(schemas.confirmarGoogleSchema), controller.confirmarGoogle);
router.delete('/google', limiteSensivel, validateMiddleware(schemas.senhaAtualSchema), controller.desconectarGoogle);

router.get('/receitas', controller.obterReceitas);
router.patch('/receitas', validateMiddleware(schemas.receitasSchema), controller.atualizarReceitas);

router.get('/preferencias', controller.obterPreferencias);
router.patch('/preferencias', validateMiddleware(schemas.preferenciasSchema), controller.atualizarPreferencias);

router.get('/dados', limiteSensivel, controller.exportarDados);

module.exports = router;
