jest.mock('../../../src/config/database', () => ({
    transacao: { findMany: jest.fn() },
    revisaoSemanal: { findUnique: jest.fn(), upsert: jest.fn(), update: jest.fn() },
}));
jest.mock('../../../src/services/transactionService', () => ({
    mapTransacao: (t) => ({ id: t.id, tipo: t.tipo }),
}));

const prisma = require('../../../src/config/database');
const service = require('../../../src/services/weeklyReviewService');

const HOJE = '2026-12-28';
const tx = (id, tipo, valor, nome = 'Lazer') => ({ id, tipo, valor, categoria: { nome, cor: '#000000' } });

beforeEach(() => {
    jest.clearAllMocks();
    prisma.transacao.findMany
        .mockResolvedValue([tx('a', 'DESPESA', 40), tx('b', 'RECEITA', 100), tx('c', 'DESPESA', 10, 'Saúde')]);
    prisma.revisaoSemanal.findUnique.mockResolvedValue({ transacoesConfirmadas: ['a', 'apagada'] });
    prisma.revisaoSemanal.upsert.mockResolvedValue({ transacoesConfirmadas: ['a'] });
});

describe('weeklyReviewService (RF-144)', () => {
    it('revisa a última semana fechada, de segunda a domingo', () => {
        expect(service.semanaEmRevisao(HOJE)).toEqual({ inicio: '2026-12-21', fim: '2026-12-27' });
        expect(service.semanaEmRevisao('2027-01-03')).toEqual({ inicio: '2026-12-21', fim: '2026-12-27' });
    });

    it('resume a semana e marca só o que ainda existe como confirmado', async () => {
        const r = await service.obterRevisao('u1', { hoje: HOJE });
        expect(r.resumo).toMatchObject({ receitas: 100, despesas: 50, saldo: 50 });
        expect(r.resumo.topCategorias[0]).toMatchObject({ nome: 'Lazer', total: 40 });
        expect(r).toMatchObject({ total: 3, confirmadas: 1, concluidaEm: null });
    });

    it('confirma só transações da semana e do usuário', async () => {
        await service.confirmar('u1', { semanaInicio: '2026-12-21', transacaoIds: ['c', 'de-outro'] }, { hoje: HOJE });
        expect(prisma.revisaoSemanal.update).toHaveBeenCalledWith(
            expect.objectContaining({ data: { transacoesConfirmadas: { push: ['c'] } } })
        );
        await expect(
            service.confirmar('u1', { semanaInicio: '2026-12-21', transacaoIds: ['de-outro'] }, { hoje: HOJE })
        ).rejects.toMatchObject({ statusCode: 404 });
    });

    it('recusa uma semana que já não é a atual', async () => {
        await expect(
            service.concluir('u1', { semanaInicio: '2026-12-14' }, { hoje: HOJE })
        ).rejects.toMatchObject({ statusCode: 409 });
    });
});
