jest.mock('../../../src/config/database', () => ({}));

const { buildWhere } = require('../../../src/repositories/transactionRepository');

describe('transactionRepository.buildWhere — ?periodo= no fuso do app (PULSO-TASK-235, BUG-21)', () => {
    const tzOriginal = process.env.TZ;

    beforeEach(() => {
        process.env.TZ = 'UTC';
    });

    afterEach(() => {
        process.env.TZ = tzOriginal;
    });

    it('com servidor em UTC, março vai de 01/03 00:00 a 31/03 23:59:59.999 em SP', () => {
        const where = buildWhere('u1', { periodo: '2026-03' });

        expect(where.data).toEqual({
            gte: new Date('2026-03-01T03:00:00.000Z'),
            lte: new Date('2026-04-01T02:59:59.999Z'),
        });
    });

    it('dataInicio/dataFim continuam tendo prioridade sobre periodo', () => {
        const where = buildWhere('u1', {
            periodo: '2026-03',
            dataInicio: '2026-03-10',
            dataFim: '2026-03-12',
        });

        expect(where.data).toEqual({
            gte: new Date('2026-03-10T03:00:00.000Z'),
            lte: new Date('2026-03-13T02:59:59.999Z'),
        });
    });
});
