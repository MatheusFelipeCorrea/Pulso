jest.mock('../../../src/config/database', () => ({
    $transaction: jest.fn(),
}));

const prisma = require('../../../src/config/database');
const metaRepository = require('../../../src/repositories/metaRepository');

const buildTx = ({ count = 1, soma = 0, meta = {} } = {}) => ({
    meta: {
        updateMany: jest.fn().mockResolvedValue({ count }),
        findFirst: jest.fn().mockResolvedValue({ id: 'meta-1', valorAlvo: 100, status: 'ATIVA', ...meta }),
        update: jest.fn().mockImplementation(async ({ data }) => ({ id: 'meta-1', ...data })),
    },
    aporteMeta: {
        create: jest.fn().mockResolvedValue({ id: 'ap-1', valor: 20 }),
        aggregate: jest.fn().mockResolvedValue({ _sum: { valor: soma } }),
    },
});

const excede = () => Object.assign(new Error('excede'), { statusCode: 400 });

describe('metaRepository.registrarAporteComSoma (BUG-15a)', () => {
    let tx;

    beforeEach(() => {
        prisma.$transaction.mockImplementation(async (fn) => fn(tx));
    });

    it('trava a meta, cria o aporte e grava valorAtual pela soma dos aportes', async () => {
        tx = buildTx({ soma: 70 });

        const result = await metaRepository.registrarAporteComSoma(
            'meta-1',
            'usr-1',
            { valor: 20, data: new Date('2026-06-10T12:00:00.000Z') },
            { onExcedeAlvo: excede }
        );

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(tx.meta.updateMany).toHaveBeenCalledWith({
            where: { id: 'meta-1', usuarioId: 'usr-1' },
            data: { valorAtual: { increment: 20 } },
        });
        expect(tx.aporteMeta.create).toHaveBeenCalled();
        expect(tx.meta.update).toHaveBeenCalledWith({
            where: { id: 'meta-1', usuarioId: 'usr-1' },
            data: { valorAtual: 70 },
        });
        expect(result.meta.valorAtual).toBe(70);
    });

    it('conclui a meta na mesma transação quando a soma atinge o alvo', async () => {
        tx = buildTx({ soma: 100 });

        const result = await metaRepository.registrarAporteComSoma(
            'meta-1',
            'usr-1',
            { valor: 20, data: new Date() },
            { onExcedeAlvo: excede }
        );

        expect(result.meta.status).toBe('CONCLUIDA');
        expect(result.meta.concluidaEm).toBeInstanceOf(Date);
    });

    it('aborta a transação quando a soma passaria do alvo (aporte simultâneo)', async () => {
        tx = buildTx({ soma: 120 });

        await expect(
            metaRepository.registrarAporteComSoma(
                'meta-1',
                'usr-1',
                { valor: 20, data: new Date() },
                { onExcedeAlvo: excede }
            )
        ).rejects.toMatchObject({ statusCode: 400 });

        expect(tx.meta.update).not.toHaveBeenCalled();
    });

    it('retorna null quando a meta não é do usuário', async () => {
        tx = buildTx({ count: 0 });

        const result = await metaRepository.registrarAporteComSoma(
            'meta-1',
            'usr-2',
            { valor: 20, data: new Date() },
            { onExcedeAlvo: excede }
        );

        expect(result).toBeNull();
        expect(tx.aporteMeta.create).not.toHaveBeenCalled();
    });
});

describe('metaRepository — excluir aporte em transação (PULSO-TASK-236)', () => {
    it('emTransacao repassa o cliente da transação e excluirAporte/atualizar o usam', async () => {
        const tx = {
            aporteMeta: { delete: jest.fn().mockResolvedValue({ id: 'ap-1' }) },
            meta: { update: jest.fn().mockResolvedValue({ id: 'meta-1', valorAtual: 0 }) },
        };
        prisma.$transaction.mockImplementation(async (fn) => fn(tx));

        const meta = await metaRepository.emTransacao(async (cliente) => {
            await metaRepository.excluirAporte('ap-1', cliente);
            return metaRepository.atualizar('meta-1', 'usr-1', { valorAtual: 0 }, cliente);
        });

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(tx.aporteMeta.delete).toHaveBeenCalledWith({ where: { id: 'ap-1' } });
        expect(tx.meta.update).toHaveBeenCalledWith({
            where: { id: 'meta-1', usuarioId: 'usr-1' },
            data: { valorAtual: 0 },
        });
        expect(meta).toEqual({ id: 'meta-1', valorAtual: 0 });
    });

    it('erro dentro da transação é propagado', async () => {
        prisma.$transaction.mockImplementation(async (fn) => fn({}));

        await expect(
            metaRepository.emTransacao(async () => {
                throw new Error('falhou');
            })
        ).rejects.toThrow('falhou');
    });
});
