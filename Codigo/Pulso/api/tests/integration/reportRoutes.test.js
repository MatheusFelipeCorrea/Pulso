jest.mock('../../src/messaging', () => ({ getStatus: jest.fn(), publishOrRun: jest.fn() }));
jest.mock('../../src/realtime/socketServer', () => ({ getSocketStatus: jest.fn() }));
jest.mock('../../src/services/reportService');

const request = require('supertest');
const app = require('../../src/app');
const reportService = require('../../src/services/reportService');
const AppError = require('../../src/utils/appError');
const { signAccessToken } = require('../../src/utils/tokenUtils');

const USUARIO = { id: 'usuario-relatorio', email: 'relatorio@pulso.test', nome: 'Relatório' };
const bearer = `Bearer ${signAccessToken(USUARIO)}`;

const ROTAS = ['/api/reports/resumo', '/api/reports/categorias/cat-1', '/api/reports/transacoes'];

describe('Rotas de relatórios (PULSO-FEAT-100)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        reportService.obterResumo.mockResolvedValue({ comparativo: {} });
        reportService.obterAnaliseCategoria.mockResolvedValue({ serie: [] });
        reportService.listarTransacoesExportacao.mockResolvedValue({ total: 0, transacoes: [] });
    });

    it.each(ROTAS)('GET %s sem token responde 401', async (rota) => {
        const res = await request(app).get(rota);
        expect(res.status).toBe(401);
    });

    it('resumo usa o usuário do token e repassa o período validado', async () => {
        const res = await request(app)
            .get('/api/reports/resumo?periodo=3m&mes=2026-12')
            .set('Authorization', bearer);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ comparativo: {} });
        expect(reportService.obterResumo).toHaveBeenCalledWith(
            USUARIO.id,
            expect.objectContaining({ periodo: '3m', mes: '2026-12' })
        );
    });

    it.each([
        ['periodo=2m', 'Período inválido'],
        ['mes=2026-13', 'Formato de mês inválido'],
        ['periodo=ano&ano=26', 'Formato de ano inválido'],
    ])('query inválida (%s) responde 400 sem chamar o serviço', async (query, mensagem) => {
        const res = await request(app).get(`/api/reports/resumo?${query}`).set('Authorization', bearer);

        expect(res.status).toBe(400);
        expect(JSON.stringify(res.body)).toContain(mensagem);
        expect(reportService.obterResumo).not.toHaveBeenCalled();
    });

    it('análise por categoria repassa o id e propaga o 404 do serviço', async () => {
        reportService.obterAnaliseCategoria.mockRejectedValue(new AppError('Categoria não encontrada', 404));

        const res = await request(app).get('/api/reports/categorias/cat-1').set('Authorization', bearer);

        expect(res.status).toBe(404);
        expect(reportService.obterAnaliseCategoria).toHaveBeenCalledWith(USUARIO.id, 'cat-1', {});
    });

    it('exportação usa o usuário do token e repassa o período', async () => {
        const res = await request(app).get('/api/reports/transacoes?periodo=6m&mes=2026-12').set('Authorization', bearer);

        expect(res.status).toBe(200);
        expect(reportService.listarTransacoesExportacao).toHaveBeenCalledWith(
            USUARIO.id,
            expect.objectContaining({ periodo: '6m', mes: '2026-12' })
        );
    });

    it.each(['mes=0050-03', 'periodo=ano&ano=0099', 'periodo=ano&ano=2101'])(
        'ano fora de 1970-2100 (%s) responde 400 sem chamar o serviço',
        async (query) => {
            const res = await request(app).get(`/api/reports/resumo?${query}`).set('Authorization', bearer);

            expect(res.status).toBe(400);
            expect(JSON.stringify(res.body)).toContain('Ano fora do intervalo');
            expect(reportService.obterResumo).not.toHaveBeenCalled();
        }
    );

    it('exportação propaga o 422 de período grande demais', async () => {
        reportService.listarTransacoesExportacao.mockRejectedValue(
            new AppError('Período grande demais para exportar. Escolha um intervalo menor.', 422)
        );

        const res = await request(app).get('/api/reports/transacoes?periodo=ano').set('Authorization', bearer);

        expect(res.status).toBe(422);
        expect(JSON.stringify(res.body)).toContain('Período grande demais');
    });
});
