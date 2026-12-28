jest.mock('../../src/messaging', () => ({ getStatus: jest.fn(), publishOrRun: jest.fn() }));
jest.mock('../../src/realtime/socketServer', () => ({ getSocketStatus: jest.fn() }));
jest.mock('../../src/services/insights/insightPanelService');
jest.mock('../../src/services/insights/insightActionService');
jest.mock('../../src/services/insights/insightScoreService');

const request = require('supertest');
const app = require('../../src/app');
const insightPanelService = require('../../src/services/insights/insightPanelService');
const insightActionService = require('../../src/services/insights/insightActionService');
const insightScoreService = require('../../src/services/insights/insightScoreService');
const { signAccessToken } = require('../../src/utils/tokenUtils');

const USUARIO = { id: 'usuario-insights', email: 'insights@pulso.test', nome: 'Insights' };
const bearer = `Bearer ${signAccessToken(USUARIO)}`;

describe('Rotas de insights', () => {
    beforeEach(() => {
        insightPanelService.obterPainel.mockResolvedValue({ semDados: false, mes: '2026-12' });
        insightPanelService.regenerarPainel.mockResolvedValue({ semDados: false, mes: '2026-12' });
        insightScoreService.historicoDoScore.mockResolvedValue([{ data: '2026-12-10', score: 70 }]);
        insightActionService.aplicarSugestao.mockResolvedValue({ status: 'APLICADA' });
        insightActionService.dispensarSugestao.mockResolvedValue({ status: 'DISPENSADA' });
    });

    it.each([
        ['get', '/api/insights'],
        ['get', '/api/insights/score'],
        ['post', '/api/insights/regenerar'],
        ['post', '/api/insights/sugestoes/aplicar'],
        ['post', '/api/insights/sugestoes/dispensar'],
    ])('%s %s sem token responde 401', async (metodo, rota) => {
        expect((await request(app)[metodo](rota)).status).toBe(401);
    });

    it('GET / usa o usuário do token e o mês informado', async () => {
        const res = await request(app).get('/api/insights?mes=2026-11').set('Authorization', bearer);

        expect(res.status).toBe(200);
        expect(insightPanelService.obterPainel).toHaveBeenCalledWith(USUARIO.id, '2026-11');
    });

    it.each(['2026-13', '202611', 'novembro'])('GET / com mes=%s responde 400', async (mes) => {
        const res = await request(app).get(`/api/insights?mes=${mes}`).set('Authorization', bearer);

        expect(res.status).toBe(400);
        expect(insightPanelService.obterPainel).not.toHaveBeenCalled();
    });

    it('GET /score devolve os pontos e valida os dias', async () => {
        const ok = await request(app).get('/api/insights/score?dias=15').set('Authorization', bearer);
        expect(ok.body).toEqual({ pontos: [{ data: '2026-12-10', score: 70 }] });
        expect(insightScoreService.historicoDoScore).toHaveBeenCalledWith(USUARIO.id, 15);

        const ruim = await request(app).get('/api/insights/score?dias=400').set('Authorization', bearer);
        expect(ruim.status).toBe(400);
    });

    it('POST /regenerar aceita corpo vazio e mês', async () => {
        await request(app).post('/api/insights/regenerar').set('Authorization', bearer).send({}).expect(200);
        expect(insightPanelService.regenerarPainel).toHaveBeenLastCalledWith(USUARIO.id, undefined);

        await request(app).post('/api/insights/regenerar').set('Authorization', bearer).send({ mes: '2026-11' }).expect(200);
        expect(insightPanelService.regenerarPainel).toHaveBeenLastCalledWith(USUARIO.id, '2026-11');
    });

    it('POST /regenerar tem freio de 5 por minuto e depois responde 429', async () => {
        const usuario = { id: 'usuario-freio', email: 'freio@pulso.test', nome: 'Freio' };
        const token = `Bearer ${signAccessToken(usuario)}`;
        const respostas = [];
        for (let i = 0; i < 6; i += 1) {
            respostas.push((await request(app).post('/api/insights/regenerar').set('Authorization', token).send({})).status);
        }

        expect(respostas).toEqual([200, 200, 200, 200, 200, 429]);
    });

    it('GET / e sugestões têm freio de 30 por minuto (DEV-1-21)', async () => {
        const token = `Bearer ${signAccessToken({ id: 'usuario-freio-get', email: 'g@pulso.test', nome: 'G' })}`;
        for (let i = 0; i < 30; i += 1) {
            await request(app).get('/api/insights').set('Authorization', token).expect(200);
        }
        const res = await request(app).post('/api/insights/sugestoes/dispensar').set('Authorization', token).send({ mes: '2026-12', chave: 'META:RESERVA' });
        expect(res.status).toBe(429);
    });

    it('sugestões: valida mês e chave e usa o usuário do token', async () => {
        const corpo = { mes: '2026-12', chave: 'ORCAMENTO:cat-1' };
        await request(app).post('/api/insights/sugestoes/aplicar').set('Authorization', bearer).send(corpo).expect(200);
        expect(insightActionService.aplicarSugestao).toHaveBeenCalledWith(USUARIO.id, corpo);

        await request(app).post('/api/insights/sugestoes/dispensar').set('Authorization', bearer).send(corpo).expect(200);
        expect(insightActionService.dispensarSugestao).toHaveBeenCalledWith(USUARIO.id, corpo);

        for (const ruim of [{ mes: '2026-12', chave: 'TUDO:x' }, { mes: '2026-12' }, { chave: 'META:RESERVA' }, { mes: '2026-12', chave: 'META:a b' }]) {
            const res = await request(app).post('/api/insights/sugestoes/aplicar').set('Authorization', bearer).send(ruim);
            expect(res.status).toBe(400);
        }
    });
});
