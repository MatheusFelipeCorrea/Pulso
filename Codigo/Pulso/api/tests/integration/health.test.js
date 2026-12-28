jest.mock('../../src/messaging', () => ({ getStatus: jest.fn() }));
jest.mock('../../src/realtime/socketServer', () => ({ getSocketStatus: jest.fn() }));

const request = require('supertest');
const app = require('../../src/app');
const messaging = require('../../src/messaging');
const { getSocketStatus } = require('../../src/realtime/socketServer');

describe('GET /api/health', () => {
    it('informa broker desativado e WebSocket sem conexões sem falhar', async () => {
        messaging.getStatus.mockReturnValue('disabled');
        getSocketStatus.mockReturnValue({ status: 'disabled', clients: 0 });

        const res = await request(app).get('/api/health');

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({
            status: 'ok',
            broker: 'disabled',
            websocket: { status: 'disabled', conexoes: 0 },
        });
    });

    it('continua 200 com o broker fora do ar', async () => {
        messaging.getStatus.mockReturnValue('down');
        getSocketStatus.mockReturnValue({ status: 'up', clients: 3 });

        const res = await request(app).get('/api/health');

        expect(res.status).toBe(200);
        expect(res.body.broker).toBe('down');
        expect(res.body.websocket).toEqual({ status: 'up', conexoes: 3 });
    });

    it('mostra o estado da IA só com contagens, sem expor chaves', async () => {
        messaging.getStatus.mockReturnValue('up');
        getSocketStatus.mockReturnValue({ status: 'up', clients: 0 });

        const res = await request(app).get('/api/health');

        expect(res.body.ia).toEqual(
            expect.objectContaining({
                configurado: expect.any(Boolean),
                chavesGemini: expect.any(Number),
                openRouter: expect.any(Boolean),
                uso: expect.any(Object),
            })
        );
    });
});
