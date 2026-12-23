const validateMiddleware = require('../../../src/middlewares/validateMiddleware');

describe('validateMiddleware', () => {
    it('chama next com AppError quando schema falha', () => {
        const middleware = validateMiddleware({
            safeParse: jest.fn(() => ({
                success: false,
                error: { issues: [{ message: 'campo inválido' }] },
            })),
        });
        const next = jest.fn();

        middleware({ body: {}, params: {}, query: {} }, {}, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                isOperational: true,
                statusCode: 400,
                message: 'campo inválido',
            })
        );
    });

    it('normaliza body/params/query quando válido', () => {
        const middleware = validateMiddleware({
            safeParse: jest.fn(() => ({
                success: true,
                data: { body: { ok: 1 }, params: { id: '1' }, query: { p: '2' } },
            })),
        });
        const req = { body: {}, params: {}, query: {} };
        const next = jest.fn();

        middleware(req, {}, next);

        expect(req).toEqual({ body: { ok: 1 }, params: { id: '1' }, query: { p: '2' } });
        expect(next).toHaveBeenCalledWith();
    });

    it('usa mensagem padrão quando issue não informa texto', () => {
        const middleware = validateMiddleware({
            safeParse: jest.fn(() => ({
                success: false,
                error: { issues: [{}] },
            })),
        });
        const next = jest.fn();

        middleware({ body: {}, params: {}, query: {} }, {}, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Dados inválidos',
            })
        );
    });

    it('aplica apenas campos presentes no resultado parseado', () => {
        const middleware = validateMiddleware({
            safeParse: jest.fn(() => ({
                success: true,
                data: { body: { ok: true } },
            })),
        });
        const req = { body: {}, params: { id: '1' }, query: { p: '2' } };
        const next = jest.fn();

        middleware(req, {}, next);

        expect(req.body).toEqual({ ok: true });
        expect(req.params).toEqual({ id: '1' });
        expect(next).toHaveBeenCalledWith();
    });
});

describe('validateMiddleware com Express 5 real (PULSO-TASK-231, BUG-26)', () => {
    const express = require('express');
    const request = require('supertest');
    const { listarTransacoesQuerySchema, excluirTransacaoSchema } = require('../../../src/schemas/transactionSchemas');
    const { queryNotificacoesSchema } = require('../../../src/schemas/notificationSchemas');
    const { cotacoesQuerySchema } = require('../../../src/schemas/moedaSchemas');
    const { listarDividasQuerySchema } = require('../../../src/schemas/debtSchemas');

    const criarApp = (metodo, schema) => {
        const app = express();
        app[metodo]('/r/:id', validateMiddleware(schema), (req, res) => res.json({ query: req.query }));
        app.use((err, req, res, _next) => res.status(err.statusCode || 500).json({ message: err.message }));
        return app;
    };

    it('entrega números convertidos e defaults do schema ao handler', async () => {
        const res = await request(criarApp('get', listarTransacoesQuerySchema)).get('/r/x?pagina=2&limite=5');

        expect(res.status).toBe(200);
        expect(res.body.query).toEqual({ pagina: 2, limite: 5, tipo: 'TODOS', recurso: 'TODOS' });
    });

    it('entrega booleanos convertidos (string "false" vira false)', async () => {
        const res = await request(criarApp('delete', excluirTransacaoSchema)).delete(
            '/r/x?excluirFuturas=false'
        );

        expect(res.body.query).toEqual({ excluirFuturas: false });

        const lida = await request(criarApp('get', queryNotificacoesSchema)).get('/r/x?lida=false');
        expect(lida.body.query).toEqual({ lida: false, limite: 20, pagina: 1 });

        const dividas = await request(criarApp('get', listarDividasQuerySchema)).get('/r/x?quitada=true');
        expect(dividas.body.query).toEqual(
            expect.objectContaining({ quitada: true, direcao: 'TODOS', pagina: 1, limite: 10 })
        );
    });

    it('entrega arrays produzidos por transform', async () => {
        const res = await request(criarApp('get', cotacoesQuerySchema)).get('/r/x?codigos=usd,%20eur');

        expect(res.body.query).toEqual({ codigos: ['USD', 'EUR'] });
    });

    it('continua respondendo 400 quando a query é inválida', async () => {
        const res = await request(criarApp('get', listarTransacoesQuerySchema)).get('/r/x?limite=999');

        expect(res.status).toBe(400);
    });
});
