jest.mock('../../../src/repositories/metaRepository');
jest.mock('../../../src/repositories/transactionRepository');
jest.mock('../../../src/services/notificationService', () => ({ criarNotificacao: jest.fn() }));
jest.mock('../../../src/services/gamificationService', () => ({ processarAposCriarMeta: jest.fn() }));
jest.mock('../../../src/services/gamification/eventosService', () => ({ aposMetaConcluida: jest.fn(), aposEvento: jest.fn() }));

const metaRepository = require('../../../src/repositories/metaRepository');
const metaController = require('../../../src/controllers/metaController');

const buildRes = () => {
    const res = { headers: {} };
    res.set = jest.fn((key, value) => {
        res.headers[key] = value;
        return res;
    });
    res.status = jest.fn(() => res);
    res.json = jest.fn(() => res);
    return res;
};

describe('metaController.listar — cabeçalhos de paginação (BUG-16a)', () => {
    it('calcula X-Total-Pages com o limite efetivo (máx. 100)', async () => {
        metaRepository.listarPorUsuario.mockResolvedValue({ metas: [], total: 250 });
        const res = buildRes();
        const next = jest.fn();

        await metaController.listar({ user: { id: 'usr-1' }, query: { limite: 150, pagina: 1 } }, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.headers['X-Total-Count']).toBe('250');
        expect(res.headers['X-Total-Pages']).toBe('3');
        expect(res.headers['X-Current-Page']).toBe('1');
    });

    it('usa o limite informado quando está dentro do teto', async () => {
        metaRepository.listarPorUsuario.mockResolvedValue({ metas: [], total: 25 });
        const res = buildRes();

        await metaController.listar({ user: { id: 'usr-1' }, query: { limite: 10 } }, res, jest.fn());

        expect(res.headers['X-Total-Pages']).toBe('3');
    });
});
