// PULSO-TASK-216 (BUG-15d): limite de 8 moedas favoritas sob concorrência.
jest.mock('../../../src/config/database', () => ({
    __store: [],
    moedaFavorita: { count: jest.fn(), create: jest.fn(), findMany: jest.fn() },
    $transaction: jest.fn(),
}));

jest.mock('../../../src/constants/currencyCatalog', () => ({
    ...jest.requireActual('../../../src/constants/currencyCatalog'),
    ensureCatalog: jest.fn(),
    isSupportedCurrency: jest.fn(),
}));

jest.mock('../../../src/providers/awesomeApiProvider', () => ({
    getRatesForCodes: jest.fn(),
}));

const prisma = require('../../../src/config/database');
const currencyCatalog = require('../../../src/constants/currencyCatalog');
const awesomeApiProvider = require('../../../src/providers/awesomeApiProvider');
const moedaFavoritaRepository = require('../../../src/repositories/moedaFavoritaRepository');
const moedaService = require('../../../src/services/moedaService');

const USER = 'user-1';
const restaurarImplementacoes = () => {
    const tick = () => new Promise((resolve) => setImmediate(resolve));
    let fila = Promise.resolve();
    prisma.moedaFavorita.count.mockImplementation(async ({ where }) => {
        await tick();
        return prisma.__store.filter((item) => item.usuarioId === where.usuarioId).length;
    });
    prisma.moedaFavorita.create.mockImplementation(async ({ data }) => {
        await tick();
        if (prisma.__store.some((item) => item.usuarioId === data.usuarioId && item.codigo === data.codigo)) {
            const error = new Error('Unique constraint');
            error.code = 'P2002';
            throw error;
        }
        prisma.__store.push({ ...data });
        return { ...data };
    });
    prisma.moedaFavorita.findMany.mockImplementation(async ({ where }) =>
        prisma.__store.filter((item) => item.usuarioId === where.usuarioId)
    );
    // Simula o isolamento Serializable: as transações não se intercalam.
    prisma.$transaction.mockImplementation((callback) => {
        const run = fila.then(() => callback({ moedaFavorita: prisma.moedaFavorita }));
        fila = run.catch(() => {});
        return run;
    });
};

describe('limite de moedas favoritas (PULSO-TASK-216 / BUG-15d)', () => {
    beforeEach(() => {
        prisma.__store.length = 0;
        restaurarImplementacoes();
        currencyCatalog.ensureCatalog.mockResolvedValue([]);
        currencyCatalog.isSupportedCurrency.mockReturnValue(true);
        awesomeApiProvider.getRatesForCodes.mockResolvedValue({});
        ['USD', 'EUR', 'GBP', 'ARS', 'JPY', 'CAD', 'CHF'].forEach((codigo) =>
            prisma.__store.push({ usuarioId: USER, codigo })
        );
    });

    it('duas adições simultâneas com 7 favoritas: só uma passa e o total fica em 8', async () => {
        const resultados = await Promise.allSettled([
            moedaService.adicionarFavorita(USER, 'AUD'),
            moedaService.adicionarFavorita(USER, 'CLP'),
        ]);

        const ok = resultados.filter((item) => item.status === 'fulfilled');
        const falhas = resultados.filter((item) => item.status === 'rejected');
        expect(ok).toHaveLength(1);
        expect(falhas).toHaveLength(1);
        expect(falhas[0].reason).toMatchObject({
            statusCode: 400,
            message: 'Limite de 8 moedas favoritas atingido',
        });
        expect(prisma.__store.filter((item) => item.usuarioId === USER)).toHaveLength(8);
    });

    it('conta e cria dentro de uma transação Serializable', async () => {
        await moedaService.adicionarFavorita(USER, 'AUD');

        expect(prisma.$transaction).toHaveBeenCalledWith(expect.any(Function), {
            isolationLevel: 'Serializable',
        });
    });

    it('mantém 409 para moeda já favoritada', async () => {
        await expect(moedaService.adicionarFavorita(USER, 'USD')).rejects.toMatchObject({
            statusCode: 409,
            message: 'Moeda já está nos favoritos',
        });
    });

    it('repete a transação em conflito de serialização (P2034)', async () => {
        const conflito = Object.assign(new Error('serialization failure'), { code: 'P2034' });
        prisma.$transaction.mockRejectedValueOnce(conflito);

        await moedaFavoritaRepository.criarComLimite(USER, 'AUD', 8);

        expect(prisma.$transaction).toHaveBeenCalledTimes(2);
        expect(prisma.__store.some((item) => item.codigo === 'AUD')).toBe(true);
    });

    it('responde 409 quando o conflito de serialização persiste', async () => {
        const conflito = Object.assign(new Error('serialization failure'), { code: 'P2034' });
        prisma.$transaction.mockRejectedValue(conflito);

        await expect(moedaService.adicionarFavorita(USER, 'AUD')).rejects.toMatchObject({
            statusCode: 409,
        });
        expect(prisma.$transaction).toHaveBeenCalledTimes(3);
    });
});
