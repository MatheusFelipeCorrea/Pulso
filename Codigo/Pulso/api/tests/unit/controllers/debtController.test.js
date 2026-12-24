jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/services/debtService');

const debtService = require('../../../src/services/debtService');
const debtController = require('../../../src/controllers/debtController');

const criarRes = () => {
    const res = {};
    res.set = jest.fn(() => res);
    res.status = jest.fn(() => res);
    res.json = jest.fn(() => res);
    return res;
};

describe('debtController.listar (PULSO-TASK-210)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('repassa os filtros já convertidos pelo schema (quitada boolean, página numérica)', async () => {
        debtService.listarDividas.mockResolvedValue({ dividas: [], total: 0, paginas: 1, pagina: 2 });
        const req = {
            user: { id: 'usr-1' },
            query: { quitada: 'false', direcao: 'ME_DEVEM', pagina: '2', limite: '5' },
        };
        const next = jest.fn();

        await debtController.listar(req, criarRes(), next);

        expect(next).not.toHaveBeenCalled();
        expect(debtService.listarDividas).toHaveBeenCalledWith(
            'usr-1',
            expect.objectContaining({ quitada: false, direcao: 'ME_DEVEM', pagina: 2, limite: 5 })
        );
    });

    it('aceita a query já convertida pelo validateMiddleware (PULSO-TASK-231)', async () => {
        debtService.listarDividas.mockResolvedValue({ dividas: [], total: 0, paginas: 1, pagina: 2 });
        const query = { quitada: false, direcao: 'ME_DEVEM', pagina: 2, limite: 5 };

        await debtController.listar({ user: { id: 'usr-1' }, query }, criarRes(), jest.fn());

        expect(debtService.listarDividas).toHaveBeenCalledWith(
            'usr-1',
            expect.objectContaining({ quitada: false, direcao: 'ME_DEVEM', pagina: 2, limite: 5 })
        );
    });

    it('envia X-Total-Count e X-Total-Pages coerentes com o filtro', async () => {
        debtService.listarDividas.mockResolvedValue({
            dividas: [{ id: 'd-1' }],
            total: 11,
            paginas: 3,
            pagina: 1,
        });
        const res = criarRes();

        await debtController.listar(
            { user: { id: 'usr-1' }, query: { quitada: 'true', limite: '5' } },
            res,
            jest.fn()
        );

        expect(res.set).toHaveBeenCalledWith('X-Total-Count', '11');
        expect(res.set).toHaveBeenCalledWith('X-Total-Pages', '3');
        expect(res.set).toHaveBeenCalledWith('X-Current-Page', '1');
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith([{ id: 'd-1' }]);
    });
});
