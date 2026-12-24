jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/services/importService', () => ({
    analisarArquivo: jest.fn(),
    confirmarImportacao: jest.fn(),
}));

const importService = require('../../../src/services/importService');
const importController = require('../../../src/controllers/importController');

describe('importController.analisarArquivo (BUG-18 / PULSO-TASK-218)', () => {
    it.each(['{invalido', 'null', '["a"]', '42'])(
        'encaminha AppError 400 quando mapeamento é inválido (%s)',
        async (mapeamento) => {
            const req = {
                user: { id: 'u1' },
                file: { buffer: Buffer.from('a;b;c'), originalname: 'extrato.csv' },
                body: { origem: 'CONTA', mapeamento },
            };
            const res = { json: jest.fn() };
            const next = jest.fn();

            await importController.analisarArquivo(req, res, next);

            expect(next).toHaveBeenCalledTimes(1);
            expect(next.mock.calls[0][0]).toMatchObject({
                statusCode: 400,
                message: 'Mapeamento de colunas inválido',
                isOperational: true,
            });
            expect(importService.analisarArquivo).not.toHaveBeenCalled();
        }
    );

    it('encaminha objeto mapeamento parseado para importService quando JSON é válido', async () => {
        importService.analisarArquivo.mockResolvedValue({ linhas: [] });
        const req = {
            user: { id: 'u1' },
            file: { buffer: Buffer.from('a;b;c'), originalname: 'extrato.csv' },
            body: {
                origem: 'CONTA',
                mapeamento: JSON.stringify({ data: 'Data', valor: 'Valor', descricao: 'Desc' }),
            },
        };
        const res = { json: jest.fn() };
        const next = jest.fn();

        await importController.analisarArquivo(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(importService.analisarArquivo).toHaveBeenCalledWith(
            'u1',
            expect.objectContaining({
                mapeamento: { data: 'Data', valor: 'Valor', descricao: 'Desc' },
            })
        );
        expect(res.json).toHaveBeenCalledWith({ linhas: [] });
    });
});
