jest.mock('../../../src/services/transactionService');
jest.mock('../../../src/services/categorySuggestionService');

const transactionService = require('../../../src/services/transactionService');
const transactionController = require('../../../src/controllers/transactionController');

const criarRes = () => {
    const res = {};
    res.status = jest.fn(() => res);
    res.send = jest.fn(() => res);
    return res;
};

describe('transactionController.excluirTransacao (PULSO-TASK-231)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        transactionService.excluirTransacao.mockResolvedValue();
    });

    it.each([
        [false, false],
        ['false', false],
        [undefined, false],
        [true, true],
        ['true', true],
    ])('excluirFuturas=%p chega ao service como %p', async (valor, esperado) => {
        const res = criarRes();
        await transactionController.excluirTransacao(
            { user: { id: 'usr-1' }, params: { id: 't-1' }, query: { excluirFuturas: valor } },
            res,
            jest.fn()
        );

        expect(transactionService.excluirTransacao).toHaveBeenCalledWith('usr-1', 't-1', esperado, undefined);
        expect(res.status).toHaveBeenCalledWith(204);
    });
});
