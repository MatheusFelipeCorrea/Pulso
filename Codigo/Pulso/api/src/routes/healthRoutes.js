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
        ia: aiProviderRouter.obterEstatisticas(),
    });
});

module.exports = router;
