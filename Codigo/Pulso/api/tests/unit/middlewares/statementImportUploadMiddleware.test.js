const express = require('express');
const request = require('supertest');
const { handleStatementUpload } = require('../../../src/middlewares/statementImportUploadMiddleware');
const errorMiddleware = require('../../../src/middlewares/errorMiddleware');

const buildTestApp = () => {
    const app = express();
    app.post('/upload', handleStatementUpload, (req, res) => {
        res.status(200).json({ filename: req.file?.originalname ?? null });
    });
    app.use(errorMiddleware);
    return app;
};

describe('statementImportUploadMiddleware (PRD-01 / PULSO-TASK-217)', () => {
    const app = buildTestApp();

    it.each(['extrato.pdf', 'extrato.ofx', 'extrato.csv', 'extrato.xlsx', 'extrato.xls'])(
        'aceita upload do formato %s',
        async (filename) => {
            const response = await request(app)
                .post('/upload')
                .attach('arquivo', Buffer.from('conteudo-teste'), filename);

            expect(response.status).toBe(200);
            expect(response.body.filename).toBe(filename);
        }
    );

    it('rejeita formato não suportado com 400', async () => {
        const response = await request(app)
            .post('/upload')
            .attach('arquivo', Buffer.from('conteudo-teste'), 'malicioso.exe');

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/PDF, OFX, CSV ou XLSX/i);
    });
});
