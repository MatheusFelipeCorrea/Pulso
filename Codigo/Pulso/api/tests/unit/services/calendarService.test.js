jest.mock('../../../src/config/database', () => ({
    transacao: { groupBy: jest.fn(), findMany: jest.fn() },
    configuracaoUsuario: { findUnique: jest.fn() },
}));
jest.mock('../../../src/repositories/reminderRepository');
jest.mock('../../../src/services/reminderService', () => {
    const tz = jest.requireActual('../../../src/utils/dateTimezone');
    return {
        startOfDay: (d) => tz.startOfDayInTimezone(d),
        endOfDay: (d) => tz.endOfDayInTimezone(d),
        diasAteVencimento: jest.fn(() => 3),
    };
});
jest.mock('../../../src/utils/fixedIncomeUtils', () => ({
    obterRecebimentosFixosConfig: jest.fn(() => [{ dia: 5, valor: 1000 }]),
    recebimentosFixosNoDia: jest.fn(() => [{ dia: 10, valor: 500 }]),
    aplicarMarcadoresRecebimentoFixo: jest.fn(),
}));

const prisma = require('../../../src/config/database');
const reminderRepository = require('../../../src/repositories/reminderRepository');
const calendarService = require('../../../src/services/calendarService');

describe('calendarService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('monta visão mensal com resumo e marcadores', async () => {
        prisma.transacao.groupBy
            .mockResolvedValueOnce([
                { tipo: 'RECEITA', _sum: { valor: 100 }, _count: { id: 1 } },
                { tipo: 'DESPESA', _sum: { valor: 60 }, _count: { id: 1 } },
            ])
            .mockResolvedValueOnce([{ tipo: 'RECEITA', _sum: { valor: 50 }, _count: { id: 1 } }]);
        prisma.transacao.findMany.mockResolvedValue([
            { data: new Date('2026-01-10T12:00:00.000Z'), tipo: 'DESPESA', valor: 20 },
        ]);
        reminderRepository.listarPorUsuario.mockResolvedValue([
            { dataVencimento: new Date('2026-01-11T12:00:00.000Z') },
        ]);
        reminderRepository.listarProximos.mockResolvedValue([
            {
                id: 'l1',
                titulo: 'Conta',
                dataVencimento: new Date('2026-01-15T12:00:00.000Z'),
                antecedencia: 'UM_DIA',
                categoria: 'OUTRO',
                valor: null,
                sincronizado: false,
                googleEventId: null,
                repetirMensal: false,
                diaRecorrencia: null,
                pago: false,
                criadoEm: new Date('2026-01-01T12:00:00.000Z'),
                atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
            },
        ]);
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({});

        const result = await calendarService.obterVisaoMes('u1', { mes: '2026-01' });

        expect(result).toEqual(
            expect.objectContaining({
                mes: '2026-01',
                resumo: expect.objectContaining({ receitasTotal: 100, despesasTotal: 60 }),
                dias: expect.any(Object),
                proximosVencimentos: expect.any(Array),
            })
        );
    });

    it('rejeita data inválida no detalhe do dia', async () => {
        await expect(calendarService.obterDetalheDia('u1', { data: '10-01-2026' })).rejects.toMatchObject(
            { statusCode: 400 }
        );
    });

    it('retorna detalhe do dia com totais', async () => {
        prisma.transacao.findMany.mockResolvedValue([
            {
                id: 'tx1',
                tipo: 'RECEITA',
                valor: 120,
                data: new Date('2026-01-10T12:00:00.000Z'),
                categoria: { id: 'c1', nome: 'Salário', icone: 'Wallet', cor: '#0f0', tipo: 'RECEITA' },
                tags: [],
            },
        ]);
        reminderRepository.listarPorUsuario.mockResolvedValue([
            {
                id: 'l1',
                titulo: 'Conta',
                dataVencimento: new Date('2026-01-10T12:00:00.000Z'),
                antecedencia: 'UM_DIA',
                categoria: 'OUTRO',
                valor: null,
                sincronizado: false,
                googleEventId: null,
                repetirMensal: false,
                diaRecorrencia: null,
                pago: false,
                criadoEm: new Date('2026-01-01T12:00:00.000Z'),
                atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
            },
        ]);
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({});

        const result = await calendarService.obterDetalheDia('u1', { data: '2026-01-10' });
        expect(result.totais).toEqual({ receitas: 120, despesas: 0, saldo: 120 });
        expect(result.data).toBe('2026-01-10');
    });

    it('não conta transferências como despesa nos marcadores do mês (RF-140)', async () => {
        prisma.transacao.groupBy.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
        prisma.transacao.findMany.mockResolvedValue([
            { data: new Date('2026-01-12T12:00:00.000Z'), tipo: 'TRANSFERENCIA', valor: 300 },
        ]);
        reminderRepository.listarPorUsuario.mockResolvedValue([]);
        reminderRepository.listarProximos.mockResolvedValue([]);
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({});

        const result = await calendarService.obterVisaoMes('u1', { mes: '2026-01' });

        const dia = result.dias['2026-01-12'];
        expect(dia.despesas).toBe(0);
        expect(dia.temDespesa).toBe(false);
    });

    it('não conta transferência como despesa no detalhe do dia (RF-140)', async () => {
        prisma.transacao.findMany.mockResolvedValue([
            { id: 'tx1', tipo: 'TRANSFERENCIA', valor: 300, data: new Date('2026-01-10T12:00:00.000Z'), categoria: null, tags: [] },
        ]);
        reminderRepository.listarPorUsuario.mockResolvedValue([]);
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({});

        const result = await calendarService.obterDetalheDia('u1', { data: '2026-01-10' });
        expect(result.totais).toEqual({ receitas: 0, despesas: 0, saldo: 0 });
    });

    describe('fuso do app com servidor em UTC (BUG-21)', () => {
        const tzOriginal = process.env.TZ;

        beforeEach(() => {
            process.env.TZ = 'UTC';
            prisma.configuracaoUsuario.findUnique.mockResolvedValue({});
            reminderRepository.listarProximos.mockResolvedValue([]);
            prisma.transacao.groupBy.mockResolvedValue([]);
        });

        afterEach(() => {
            process.env.TZ = tzOriginal;
            jest.useRealTimers();
        });

        it('detalhe do dia busca o dia civil do app, não o anterior', async () => {
            prisma.transacao.findMany.mockResolvedValue([]);
            reminderRepository.listarPorUsuario.mockResolvedValue([]);

            const result = await calendarService.obterDetalheDia('u1', { data: '2026-01-10' });

            const intervalo = {
                gte: new Date('2026-01-10T03:00:00.000Z'),
                lte: new Date('2026-01-11T02:59:59.999Z'),
            };
            expect(prisma.transacao.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: { usuarioId: 'u1', data: intervalo } })
            );
            expect(reminderRepository.listarPorUsuario).toHaveBeenCalledWith('u1', {
                inicio: intervalo.gte,
                fim: intervalo.lte,
            });
            expect(result.data).toBe('2026-01-10');
        });

        it('marca transação da noite de 31/01 no dia 31, dentro do mês de janeiro', async () => {
            prisma.transacao.findMany.mockResolvedValue([
                // 31/01 22:00 em SP = 01/02 01:00 UTC
                { data: new Date('2026-02-01T01:00:00.000Z'), tipo: 'DESPESA', valor: 40 },
            ]);
            reminderRepository.listarPorUsuario.mockResolvedValue([]);

            const result = await calendarService.obterVisaoMes('u1', { mes: '2026-01' });

            expect(prisma.transacao.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: {
                        usuarioId: 'u1',
                        data: {
                            gte: new Date('2026-01-01T03:00:00.000Z'),
                            lte: new Date('2026-02-01T02:59:59.999Z'),
                        },
                    },
                })
            );
            expect(result.dias['2026-01-31']).toEqual(expect.objectContaining({ despesas: 40 }));
            expect(result.dias['2026-02-01']).toBeUndefined();
        });

        it('sem ?mes= usa o mês corrente no fuso do app', async () => {
            jest.useFakeTimers().setSystemTime(new Date('2026-02-01T01:00:00.000Z'));
            prisma.transacao.findMany.mockResolvedValue([]);
            reminderRepository.listarPorUsuario.mockResolvedValue([]);

            const result = await calendarService.obterVisaoMes('u1', {});

            expect(result.mes).toBe('2026-01');
        });
    });
});
