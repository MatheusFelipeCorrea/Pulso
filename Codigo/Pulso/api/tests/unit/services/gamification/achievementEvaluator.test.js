jest.mock('../../../../src/config/database', () => ({
    transacao: { count: jest.fn(), findMany: jest.fn() },
    sequencia: { findUnique: jest.fn() },
    diaAtivo: { findMany: jest.fn() },
    orcamento: { findMany: jest.fn(), groupBy: jest.fn() },
    aporteMeta: { findMany: jest.fn() },
    desafioMensal: { findMany: jest.fn() },
    notificacao: { findMany: jest.fn() },
    divida: { findMany: jest.fn() },
    meta: { findMany: jest.fn() },
    usuario: { findUnique: jest.fn() },
    perguntaQuiz: { findMany: jest.fn() },
    respostaQuiz: { findMany: jest.fn() },
    membroGrupo: { count: jest.fn() },
    grupo: { count: jest.fn() },
}));

const prisma = require('../../../../src/config/database');
const avaliador = require('../../../../src/services/gamification/achievementEvaluator');

const HOJE = '2026-12-24';
const ctx = (evento = 'TUDO') => avaliador.criarContexto('u1', { evento, hoje: HOJE });

describe('achievementEvaluator (PULSO-TASK-258)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        prisma.transacao.findMany.mockResolvedValue([]);
        prisma.orcamento.findMany.mockResolvedValue([]);
        prisma.aporteMeta.findMany.mockResolvedValue([]);
        prisma.desafioMensal.findMany.mockResolvedValue([]);
        prisma.diaAtivo.findMany.mockResolvedValue([]);
        prisma.notificacao.findMany.mockResolvedValue([]);
    });

    describe('escuta', () => {
        it('cada critério só é reavaliado nos eventos dele', () => {
            const contagemTransacoes = { tipo: 'CONTAGEM', fonte: 'TRANSACOES', min: 10 };
            expect(avaliador.escuta(contagemTransacoes, 'TRANSACAO')).toBe(true);
            expect(avaliador.escuta(contagemTransacoes, 'IMPORTACAO')).toBe(true);
            expect(avaliador.escuta(contagemTransacoes, 'META')).toBe(false);
            expect(avaliador.escuta({ tipo: 'MESES_SEGUIDOS', regra: 'POSITIVO', min: 1 }, 'TRANSACAO')).toBe(false);
            expect(avaliador.escuta({ tipo: 'MESES_SEGUIDOS', regra: 'POSITIVO', min: 1 }, 'MENSAL')).toBe(true);
            expect(avaliador.escuta({ tipo: 'MES_ALGUM', regra: 'CARTEIRA_COMPLETA' }, 'DIARIO')).toBe(true);
            expect(avaliador.escuta({ tipo: 'ELO', tier: 'OURO' }, 'COMPRA')).toBe(true);
            expect(avaliador.escuta({ tipo: 'EVENTO', evento: 'IMPORTACAO' }, 'TUDO')).toBe(true);
        });
    });

    it('CONTAGEM ignora os ajustes de saldo da importação e memoriza a consulta', async () => {
        prisma.transacao.count.mockResolvedValue(10);
        const c = ctx();

        await expect(avaliador.avaliarCriterio(c, { tipo: 'CONTAGEM', fonte: 'TRANSACOES', min: 10 })).resolves.toEqual({
            atingido: true,
            atual: 10,
            alvo: 10,
        });
        await avaliador.avaliarCriterio(c, { tipo: 'CONTAGEM', fonte: 'TRANSACOES', min: 100 });

        expect(prisma.transacao.count).toHaveBeenCalledTimes(1);
        expect(prisma.transacao.count.mock.calls[0][0].where.AND[1]).toEqual({
            OR: [{ descricao: null }, { descricao: { not: expect.any(String) } }],
        });
    });

    it('EVENTO só vale no próprio evento (primeira importação)', async () => {
        const criterio = { tipo: 'EVENTO', evento: 'IMPORTACAO' };
        await expect(avaliador.avaliarCriterio(ctx('IMPORTACAO'), criterio)).resolves.toMatchObject({ atingido: true });
        await expect(avaliador.avaliarCriterio(ctx('TUDO'), criterio)).resolves.toMatchObject({ atingido: false });
    });

    it('STREAK usa o recorde: quem já chegou a 7 não perde ao quebrar', async () => {
        prisma.sequencia.findUnique.mockResolvedValue({ sequenciaAtual: 1, maiorSequencia: 9, xp: 0 });
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'STREAK', min: 7 })).resolves.toMatchObject({ atingido: true });
    });

    it('ELO compara o XP com o início do elo pedido', async () => {
        prisma.sequencia.findUnique.mockResolvedValue({ xp: 2699 });
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'ELO', tier: 'OURO' })).resolves.toEqual({
            atingido: false,
            atual: 2699,
            alvo: 2700,
        });
        prisma.sequencia.findUnique.mockResolvedValue({ xp: 2700 });
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'ELO', tier: 'OURO' })).resolves.toMatchObject({ atingido: true });
    });

    it('PERFIL_COMPLETO exige foto e modo de uso', async () => {
        prisma.usuario.findUnique.mockResolvedValue({ urlAvatar: null, configuracoes: { modoUso: 'CLT' } });
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'PERFIL_COMPLETO' })).resolves.toEqual({ atingido: false, atual: 1, alvo: 2 });
        prisma.usuario.findUnique.mockResolvedValue({ urlAvatar: 'https://x/y.png', configuracoes: { modoUso: 'PJ' } });
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'PERFIL_COMPLETO' })).resolves.toMatchObject({ atingido: true });
    });

    it('meses vêm do fuso de São Paulo: transação 01h UTC de 1º/12 ainda é novembro', async () => {
        prisma.transacao.findMany.mockResolvedValue([
            { tipo: 'RECEITA', recurso: 'DINHEIRO', valor: '1000', data: new Date('2026-12-01T01:00:00.000Z'), categoriaId: null },
            { tipo: 'DESPESA', recurso: 'DINHEIRO', valor: '100', data: new Date('2026-11-15T12:00:00.000Z'), categoriaId: 'c' },
        ]);
        await expect(
            avaliador.avaliarCriterio(ctx(), { tipo: 'MESES_SEGUIDOS', regra: 'POSITIVO', min: 1 })
        ).resolves.toMatchObject({ atingido: true });
    });

    it('RESERVA soma o saldo da Poupança com transferências', async () => {
        prisma.transacao.findMany.mockResolvedValue([
            { tipo: 'DESPESA', recurso: 'DINHEIRO', valor: '1000', data: new Date('2026-11-10T12:00:00.000Z'), categoriaId: 'c' },
            { tipo: 'TRANSFERENCIA', recurso: 'DINHEIRO', recursoDestino: 'POUPANCA', valor: '1000', data: new Date('2026-11-11T12:00:00.000Z'), categoriaId: null },
        ]);
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'RESERVA', meses: 1 })).resolves.toEqual({
            atingido: true,
            atual: 1000,
            alvo: 1000,
        });
    });

    it('ORCAMENTOS_NO_MES pega o mês com mais categorias orçadas', async () => {
        prisma.orcamento.groupBy.mockResolvedValue([{ _count: { _all: 3 } }, { _count: { _all: 5 } }]);
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'ORCAMENTOS_NO_MES', min: 5 })).resolves.toMatchObject({ atingido: true });
    });

    it('ENCICLOPEDIA: um acerto em cada tema ativo', async () => {
        prisma.perguntaQuiz.findMany.mockResolvedValue([{ tema: 'ORCAMENTO' }, { tema: 'DIVIDAS' }]);
        prisma.respostaQuiz.findMany.mockResolvedValue([{ tema: 'ORCAMENTO' }]);
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'ENCICLOPEDIA' })).resolves.toEqual({ atingido: false, atual: 1, alvo: 2 });
    });

    it('GRUPOS conta quem criou ou entrou', async () => {
        prisma.membroGrupo.count.mockResolvedValue(0);
        prisma.grupo.count.mockResolvedValue(1);
        await expect(avaliador.avaliarCriterio(ctx(), { tipo: 'CONTAGEM', fonte: 'GRUPOS', min: 1 })).resolves.toMatchObject({ atingido: true });
    });

    it('carrega os dados mensais uma vez para várias conquistas', async () => {
        const c = ctx();
        await avaliador.avaliarCriterio(c, { tipo: 'MESES_SEGUIDOS', regra: 'POSITIVO', min: 1 });
        await avaliador.avaliarCriterio(c, { tipo: 'MES_ALGUM', regra: 'MAIS_LEVE' });
        await avaliador.avaliarCriterio(c, { tipo: 'RESERVA', meses: 1 });
        expect(prisma.transacao.findMany).toHaveBeenCalledTimes(1);
        expect(prisma.orcamento.findMany).toHaveBeenCalledTimes(1);
    });
});
