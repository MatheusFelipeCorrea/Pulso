jest.mock('../../../src/config/database', () => ({
    transacao: { findFirst: jest.fn() },
    insightAcao: { create: jest.fn(), deleteMany: jest.fn() },
}));
jest.mock('../../../src/repositories/transactionRepository');
jest.mock('../../../src/utils/logger', () => ({ info: jest.fn() }));

const prisma = require('../../../src/config/database');
const transactionRepository = require('../../../src/repositories/transactionRepository');
const { runRecurringTransactions } = require('../../../src/jobs/recurringTransactions');

describe('recurringTransactions job', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers().setSystemTime(new Date('2026-01-10T12:00:00.000Z'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('cria transação filha para ocorrência do dia', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                usuarioId: 'u1',
                categoriaId: 'c1',
                tipo: 'DESPESA',
                recurso: 'DINHEIRO',
                valor: 20,
                descricao: 'assinatura',
                data: new Date('2025-12-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=MONTHLY',
                tags: [{ tagId: 'tag-1' }],
            },
        ]);
        prisma.transacao.findFirst.mockResolvedValue(null);
        transactionRepository.criar.mockResolvedValue({ id: 'f1' });
        transactionRepository.vincularTags.mockResolvedValue(undefined);

        await runRecurringTransactions();

        expect(transactionRepository.criar).toHaveBeenCalled();
        expect(transactionRepository.vincularTags).toHaveBeenCalledWith('f1', ['tag-1']);
    });

    it('não cria filha quando já existe transação do dia', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                data: new Date('2025-12-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=MONTHLY',
            },
        ]);
        prisma.transacao.findFirst.mockResolvedValue({ id: 'f1' });

        await runRecurringTransactions();
        expect(transactionRepository.criar).not.toHaveBeenCalled();
    });

    it('ignora ocorrência quando regra UNTIL já passou', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                data: new Date('2025-01-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=MONTHLY;UNTIL=20251231',
            },
        ]);

        await runRecurringTransactions();
        expect(transactionRepository.criar).not.toHaveBeenCalled();
    });

    it('cria filha para FREQ=WEEKLY no mesmo dia da semana', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                usuarioId: 'u1',
                categoriaId: 'c1',
                tipo: 'DESPESA',
                recurso: 'DINHEIRO',
                valor: 20,
                data: new Date('2026-01-03T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=WEEKLY',
                tags: [],
            },
        ]);
        prisma.transacao.findFirst.mockResolvedValue(null);
        transactionRepository.criar.mockResolvedValue({ id: 'f1' });

        await runRecurringTransactions();
        expect(transactionRepository.criar).toHaveBeenCalled();
        expect(transactionRepository.vincularTags).not.toHaveBeenCalled();
    });

    it('ignora FREQ=WEEKLY quando dia da semana não coincide', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                data: new Date('2026-01-05T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=WEEKLY',
            },
        ]);

        await runRecurringTransactions();
        expect(transactionRepository.criar).not.toHaveBeenCalled();
    });

    it('cria filha para FREQ=YEARLY na mesma data', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                usuarioId: 'u1',
                categoriaId: 'c1',
                tipo: 'DESPESA',
                recurso: 'DINHEIRO',
                valor: 20,
                data: new Date('2025-01-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=YEARLY',
                tags: [],
            },
        ]);
        prisma.transacao.findFirst.mockResolvedValue(null);
        transactionRepository.criar.mockResolvedValue({ id: 'f1' });

        await runRecurringTransactions();
        expect(transactionRepository.criar).toHaveBeenCalled();
    });

    it('não cria filha no dia da própria mãe (mãe futura que chegou ou criada hoje) (BUG-05)', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                usuarioId: 'u1',
                categoriaId: 'c1',
                tipo: 'DESPESA',
                recurso: 'DINHEIRO',
                valor: 20,
                data: new Date('2026-01-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=MONTHLY',
                tags: [],
            },
            {
                id: 'm2',
                data: new Date('2026-01-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=WEEKLY',
                tags: [],
            },
            {
                id: 'm3',
                data: new Date('2026-01-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=YEARLY',
                tags: [],
            },
        ]);
        prisma.transacao.findFirst.mockResolvedValue(null);

        await runRecurringTransactions();

        expect(prisma.transacao.findFirst).not.toHaveBeenCalled();
        expect(transactionRepository.criar).not.toHaveBeenCalled();
    });

    it('não cria filha antes da data de uma mãe futura', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                data: new Date('2026-02-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=MONTHLY',
                tags: [],
            },
        ]);

        await runRecurringTransactions();

        expect(transactionRepository.criar).not.toHaveBeenCalled();
    });

    it('copia recursoDestino nas filhas de transferência recorrente (BUG-04)', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                usuarioId: 'u1',
                categoriaId: null,
                tipo: 'TRANSFERENCIA',
                recurso: 'DINHEIRO',
                recursoDestino: 'POUPANCA',
                valor: 100,
                descricao: 'reserva',
                data: new Date('2025-12-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=MONTHLY',
                tags: [],
            },
        ]);
        prisma.transacao.findFirst.mockResolvedValue(null);
        transactionRepository.criar.mockResolvedValue({ id: 'f1' });

        await runRecurringTransactions();

        expect(transactionRepository.criar).toHaveBeenCalledWith(
            expect.objectContaining({
                tipo: 'TRANSFERENCIA',
                recurso: 'DINHEIRO',
                recursoDestino: 'POUPANCA',
                categoriaId: null,
                paiId: 'm1',
            })
        );
    });

    it('grava recursoDestino nulo nas filhas de receita/despesa', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            {
                id: 'm1',
                usuarioId: 'u1',
                categoriaId: 'c1',
                tipo: 'DESPESA',
                recurso: 'DINHEIRO',
                valor: 20,
                data: new Date('2025-12-10T12:00:00.000Z'),
                regraRecorrencia: 'FREQ=MONTHLY',
                tags: [],
            },
        ]);
        prisma.transacao.findFirst.mockResolvedValue(null);
        transactionRepository.criar.mockResolvedValue({ id: 'f1' });

        await runRecurringTransactions();

        expect(transactionRepository.criar).toHaveBeenCalledWith(
            expect.objectContaining({ recursoDestino: null })
        );
    });

    describe('MONTHLY nos dias 29 a 31 (BUG-08)', () => {
        const maeDia31 = {
            id: 'm31',
            usuarioId: 'u1',
            categoriaId: 'c1',
            tipo: 'DESPESA',
            recurso: 'DINHEIRO',
            valor: 50,
            data: new Date(2026, 0, 31, 12),
            regraRecorrencia: 'FREQ=MONTHLY;INTERVAL=1',
            tags: [],
        };

        beforeEach(() => {
            transactionRepository.listarRecorrentesMae.mockResolvedValue([maeDia31]);
            prisma.transacao.findFirst.mockResolvedValue(null);
            transactionRepository.criar.mockResolvedValue({ id: 'f1' });
        });

        it('gera a ocorrência em 28/02 (último dia de fevereiro)', async () => {
            jest.setSystemTime(new Date(2026, 1, 28, 9));

            await runRecurringTransactions();

            expect(transactionRepository.criar).toHaveBeenCalledWith(
                expect.objectContaining({ paiId: 'm31', data: new Date('2026-02-28T12:00:00.000Z') })
            );
        });

        it('recupera a ocorrência perdida nos últimos dias, mas não meses antigos', async () => {
            jest.setSystemTime(new Date('2026-03-04T12:00:00.000Z'));

            await runRecurringTransactions();

            expect(transactionRepository.criar).toHaveBeenCalledTimes(1);
            expect(transactionRepository.criar).toHaveBeenCalledWith(
                expect.objectContaining({ data: new Date('2026-02-28T12:00:00.000Z') })
            );
        });

        it('não recria a ocorrência já registrada (apagada pelo usuário ou job em paralelo)', async () => {
            prisma.insightAcao.create.mockRejectedValueOnce({ code: 'P2002' });
            jest.setSystemTime(new Date(2026, 1, 28, 9));

            await runRecurringTransactions();

            expect(transactionRepository.criar).not.toHaveBeenCalled();
        });

        it('gera em 29/02 em ano bissexto', async () => {
            transactionRepository.listarRecorrentesMae.mockResolvedValue([
                { ...maeDia31, data: new Date(2027, 11, 31, 12) },
            ]);
            jest.setSystemTime(new Date(2028, 1, 29, 9));

            await runRecurringTransactions();

            expect(transactionRepository.criar).toHaveBeenCalledTimes(1);
        });

        it('gera em 30/04 e não em dias anteriores do mês', async () => {
            jest.setSystemTime(new Date(2026, 3, 29, 9));
            await runRecurringTransactions();
            expect(transactionRepository.criar).not.toHaveBeenCalled();

            jest.setSystemTime(new Date(2026, 3, 30, 9));
            await runRecurringTransactions();
            expect(transactionRepository.criar).toHaveBeenCalledTimes(1);
        });

        it('mantém o dia 31 em meses de 31 dias', async () => {
            jest.setSystemTime(new Date(2026, 2, 30, 9));
            await runRecurringTransactions();
            expect(transactionRepository.criar).not.toHaveBeenCalled();

            jest.setSystemTime(new Date(2026, 2, 31, 9));
            await runRecurringTransactions();
            expect(transactionRepository.criar).toHaveBeenCalledTimes(1);
        });

        it('YEARLY de 29/02 cai em 28/02 em ano não bissexto', async () => {
            transactionRepository.listarRecorrentesMae.mockResolvedValue([
                { ...maeDia31, data: new Date(2024, 1, 29, 12), regraRecorrencia: 'FREQ=YEARLY' },
            ]);
            jest.setSystemTime(new Date(2026, 1, 28, 9));

            await runRecurringTransactions();

            expect(transactionRepository.criar).toHaveBeenCalledTimes(1);
        });
    });

    it('ignora regra desconhecida ou ausente', async () => {
        transactionRepository.listarRecorrentesMae.mockResolvedValue([
            { id: 'm1', data: new Date('2026-01-10T12:00:00.000Z'), regraRecorrencia: null },
            { id: 'm2', data: new Date('2026-01-10T12:00:00.000Z'), regraRecorrencia: 'FREQ=DAILY' },
        ]);

        await runRecurringTransactions();
        expect(transactionRepository.criar).not.toHaveBeenCalled();
    });
});
