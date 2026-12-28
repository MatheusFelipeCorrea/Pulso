const { Router } = require('express');
const messaging = require('../messaging');
const { getSocketStatus } = require('../realtime/socketServer');
const aiProviderRouter = require('../services/ai/aiProviderRouter');

const router = Router();

/** Apenas informa o estado do broker e do WebSocket: a API segue saudável com eles fora (fallback local). */
router.get('/', (req, res) => {
    const websocket = getSocketStatus();
    res.json({
        status: 'ok',
        message: '💜 Pulso API rodando!',
        broker: messaging.getStatus(),
        websocket: { status: websocket.status, conexoes: websocket.clients },
        // DEV-1-23: rota pública informa só se a IA está configurada.
        ia: { configurado: aiProviderRouter.estaConfigurado() },
    });
});

module.exports = router;
