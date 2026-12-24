jest.mock('../../src/messaging', () => ({ getStatus: jest.fn(), publishOrRun: jest.fn() }));
jest.mock('../../src/realtime/socketServer', () => ({ getSocketStatus: jest.fn() }));
jest.mock('../../src/services/gamification/resumoService');
jest.mock('../../src/services/gamification/challengeService');
jest.mock('../../src/services/gamification/rankingService');

const request = require('supertest');
const app = require('../../src/app');
const resumoService = require('../../src/services/gamification/resumoService');
const challengeService = require('../../src/services/gamification/challengeService');
const rankingService = require('../../src/services/gamification/rankingService');
const { signAccessToken } = require('../../src/utils/tokenUtils');

const USUARIO = { id: 'usuario-gamificacao', email: 'gamificacao@pulso.test', nome: 'Gamificação' };
const bearer = `Bearer ${signAccessToken(USUARIO)}`;

describe('Rotas de gamificação (PULSO-TASK-256)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        resumoService.obterResumo.mockResolvedValue({ ativa: false });
        resumoService.listarHistorico.mockResolvedValue({ dias: 7, totalXp: 0, eventos: [] });
        resumoService.obterPreferencias.mockResolvedValue({ ativa: true });
        resumoService.atualizarPreferencias.mockImplementation(async (_id, { ativa }) => ({ ativa }));
    });

    it.each([
        ['get', '/api/gamification/resumo'],
        ['get', '/api/gamification/historico'],
        ['get', '/api/gamification/desafios'],
        ['get', '/api/gamification/ranking'],
        ['get', '/api/gamification/preferencias'],
        ['patch', '/api/gamification/preferencias'],
    ])('%s %s sem token responde 401', async (metodo, rota) => {
        const res = await request(app)[metodo](rota);
        expect(res.status).toBe(401);
    });

    it('resumo usa o usuário do token', async () => {
        const res = await request(app).get('/api/gamification/resumo').set('Authorization', bearer);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ ativa: false });
        expect(resumoService.obterResumo).toHaveBeenCalledWith(USUARIO.id);
    });

    it('histórico usa 7 dias por padrão e aceita até 30', async () => {
        await request(app).get('/api/gamification/historico').set('Authorization', bearer).expect(200);
        expect(resumoService.listarHistorico).toHaveBeenLastCalledWith(USUARIO.id, { dias: 7 });

        await request(app).get('/api/gamification/historico?dias=30').set('Authorization', bearer).expect(200);
        expect(resumoService.listarHistorico).toHaveBeenLastCalledWith(USUARIO.id, { dias: 30 });
    });

    it.each(['0', '31', 'abc', '2.5'])('histórico com dias=%s responde 400', async (dias) => {
        const res = await request(app)
            .get(`/api/gamification/historico?dias=${dias}`)
            .set('Authorization', bearer);

        expect(res.status).toBe(400);
        expect(resumoService.listarHistorico).not.toHaveBeenCalled();
    });

    it('ranking usa a semana por padrão e aceita geral', async () => {
        rankingService.obterRanking.mockResolvedValue({ ativa: true, topo: [] });

        await request(app).get('/api/gamification/ranking').set('Authorization', bearer).expect(200);
        expect(rankingService.obterRanking).toHaveBeenLastCalledWith(USUARIO.id, { periodo: 'semana' });

        await request(app).get('/api/gamification/ranking?periodo=geral').set('Authorization', bearer).expect(200);
        expect(rankingService.obterRanking).toHaveBeenLastCalledWith(USUARIO.id, { periodo: 'geral' });
    });

    it('ranking com periodo inválido responde 400', async () => {
        const res = await request(app).get('/api/gamification/ranking?periodo=mes').set('Authorization', bearer);
        expect(res.status).toBe(400);
        expect(rankingService.obterRanking).not.toHaveBeenCalled();
    });

    it('desafios usa 12 por padrão e aceita até 24', async () => {
        challengeService.listarHistorico.mockResolvedValue({ ativa: true, desafios: [] });

        const res = await request(app).get('/api/gamification/desafios').set('Authorization', bearer);
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ ativa: true, desafios: [] });
        expect(challengeService.listarHistorico).toHaveBeenLastCalledWith(USUARIO.id, { limite: 12 });

        await request(app).get('/api/gamification/desafios?limite=24').set('Authorization', bearer).expect(200);
        expect(challengeService.listarHistorico).toHaveBeenLastCalledWith(USUARIO.id, { limite: 24 });
    });

    it.each(['0', '25', 'abc'])('desafios com limite=%s responde 400', async (limite) => {
        const res = await request(app).get(`/api/gamification/desafios?limite=${limite}`).set('Authorization', bearer);
        expect(res.status).toBe(400);
        expect(challengeService.listarHistorico).not.toHaveBeenCalled();
    });

    it('lê e grava a preferência do módulo', async () => {
        const lida = await request(app).get('/api/gamification/preferencias').set('Authorization', bearer);
        expect(lida.body).toEqual({ ativa: true });

        const gravada = await request(app)
            .patch('/api/gamification/preferencias')
            .set('Authorization', bearer)
            .send({ ativa: false });

        expect(gravada.status).toBe(200);
        expect(gravada.body).toEqual({ ativa: false });
        expect(resumoService.atualizarPreferencias).toHaveBeenCalledWith(USUARIO.id, { ativa: false });
    });

    it.each([{}, { ativa: 'sim' }, { ativa: 1 }])('PATCH com corpo inválido (%j) responde 400', async (corpo) => {
        const res = await request(app)
            .patch('/api/gamification/preferencias')
            .set('Authorization', bearer)
            .send(corpo);

        expect(res.status).toBe(400);
        expect(resumoService.atualizarPreferencias).not.toHaveBeenCalled();
    });
});
