jest.mock('../../../../src/config/database', () => ({
    transacao: { findMany: jest.fn() },
    categoria: { findMany: jest.fn() },
}));
jest.mock('../../../../src/services/insights/insightContextService', () => ({
    carregarDados: jest.fn(),
    agregarContexto: jest.fn(),
}));

const prisma = require('../../../../src/config/database');
const { carregarDados, agregarContexto } = require('../../../../src/services/insights/insightContextService');
const { montarContexto, LIMITE_ULTIMAS } = require('../../../../src/services/chatbot/chatContextService');

const base = () => ({
    mesAtual: true,
    diasNoMes: 31,
    diasDecorridos: 24,
    temDados: true,
    resumo: { receitas: 3000, despesas: 1200, saldo: 1800 },
    serie: [{ mes: '2026-11', receitas: 3000, despesas: 2000 }],
    categorias: [
        { id: 'cat-1', nome: 'Mercado', atual: 450, mesAnterior: 400, mediaAnteriores: 420, usuarioId: 'u1', extra: 'x' },
    ],
    orcamento: [{ categoria: 'Mercado', limite: 500, gasto: 450, percentualUsado: 90, id: 'orc-1', usuarioId: 'u1' }],
    metas: [{ id: 'meta-1', nome: 'Viagem', valorAlvo: 5000, valorAtual: 1000, percentual: 20, prazo: null, usuarioId: 'u1' }],
    recursos: { saldos: { DINHEIRO: 100 }, gastoNoMes: {}, interno: 'x' },
    saldoAcumulado: 1500,
    perfil: { modoUso: 'PESSOAL' },
    email: 'a@b.com',
});

describe('chatContextService (PULSO-TASK-269, RN-130/181)', () => {
    beforeEach(() => {
        carregarDados.mockResolvedValue({ bruto: true });
        agregarContexto.mockReturnValue(base());
        prisma.transacao.findMany.mockResolvedValue([
            {
                data: new Date('2026-12-23T12:00:00Z'),
                tipo: 'DESPESA',
                valor: '45.456',
                descricao: 'Almoço '.repeat(30),
                recurso: 'DINHEIRO',
                categoria: { nome: 'Alimentação' },
            },
            { data: new Date('2026-12-22T12:00:00Z'), tipo: 'RECEITA', valor: 10, descricao: null, recurso: 'DINHEIRO', categoria: null },
        ]);
        prisma.categoria.findMany.mockResolvedValue([
            { nome: 'Alimentação', tipo: 'DESPESA' },
            { nome: 'Salário', tipo: 'RECEITA' },
        ]);
    });

    it('toda consulta é filtrada pelo usuário do token', async () => {
        await montarContexto('u1', { hoje: '2026-12-24' });
        expect(carregarDados).toHaveBeenCalledWith('u1', '2026-12', { hoje: '2026-12-24' });
        expect(prisma.transacao.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'u1' }, take: LIMITE_ULTIMAS }));
        expect(prisma.categoria.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'u1' } }));
    });

    it('não vaza ids, e-mail nem campos internos para a IA', async () => {
        const contexto = await montarContexto('u1', { hoje: '2026-12-24' });
        const json = JSON.stringify(contexto);
        expect(json).not.toMatch(/"id"|usuarioId|a@b\.com|cat-1|meta-1|orc-1|interno|"email"/);
        expect(contexto.categorias[0]).toEqual({ nome: 'Mercado', atual: 450, mesAnterior: 400, mediaAnteriores: 420 });
        expect(contexto.metas[0]).toEqual({ nome: 'Viagem', valorAlvo: 5000, valorAtual: 1000, percentual: 20, prazo: null });
        expect(contexto.recursos).toEqual({ saldos: { DINHEIRO: 100 }, gastoNoMes: {} });
    });

    it('formata últimas transações (data, valor, descrição curta) e lista categorias por tipo', async () => {
        const contexto = await montarContexto('u1', { hoje: '2026-12-24' });
        expect(contexto.ultimasTransacoes[0]).toMatchObject({ data: '2026-12-23', tipo: 'DESPESA', valor: 45.46, categoria: 'Alimentação' });
        expect(contexto.ultimasTransacoes[0].descricao.length).toBeLessThanOrEqual(60);
        expect(contexto.ultimasTransacoes[1]).toMatchObject({ descricao: '', categoria: null });
        expect(contexto.categoriasDoUsuario).toEqual({ despesa: ['Alimentação'], receita: ['Salário'] });
        expect(contexto).toMatchObject({ hoje: '2026-12-24', mes: '2026-12', saldoAcumulado: 1500 });
    });
});
