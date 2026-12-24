jest.mock('../../../../src/config/database', () => ({
    desafioMensal: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
    },
    transacao: { findMany: jest.fn(), aggregate: jest.fn(), groupBy: jest.fn(), count: jest.fn() },
    diaAtivo: { findMany: jest.fn(), count: jest.fn() },
    quizDiario: { findMany: jest.fn(), count: jest.fn() },
    orcamento: { findMany: jest.fn() },
    meta: { findMany: jest.fn() },
    divida: { findMany: jest.fn() },
    categoria: { findMany: jest.fn() },
    aporteMeta: { aggregate: jest.fn() },
    pagamentoDivida: { findMany: jest.fn() },
    sequencia: { findUnique: jest.fn() },
    usuario: { findMany: jest.fn() },
}));
jest.mock('../../../../src/services/gamification/moduloService', () => ({ gamificacaoAtiva: jest.fn() }));
jest.mock('../../../../src/services/gamification/xpService', () => ({ concederXp: jest.fn() }));
jest.mock('../../../../src/services/gamification/conquistasService', () => ({ avaliarEvento: jest.fn() }));
jest.mock('../../../../src/services/notificationService', () => ({ criarNotificacao: jest.fn() }));
jest.mock('../../../../src/utils/logger', () => ({ info: jest.fn(), warn: jest.fn(), error: jest.fn() }));

const prisma = require('../../../../src/config/database');
const moduloService = require('../../../../src/services/gamification/moduloService');
const xpService = require('../../../../src/services/gamification/xpService');
const conquistasService = require('../../../../src/services/gamification/conquistasService');
const notificationService = require('../../../../src/services/notificationService');
const service = require('../../../../src/services/gamification/challengeService');

const HOJE = '2026-12-15';

const desafio = (sobrescrever = {}) => ({
    id: 'd1',
    usuarioId: 'u1',
    mes: 12,
    ano: 2026,
    modelo: 'DIAS_ATIVOS',
    titulo: 'Fique ativo em 15 dias',
    descricao: 'desc',
    criterio: { modelo: 'DIAS_ATIVOS' },
    dificuldade: 'FACIL',
    recompensaXp: 100,
    alvo: '15',
    atual: '0',
    progresso: '0',
    status: 'ATIVO',
    concluido: false,
    concluidoEm: null,
    ...sobrescrever,
});

const nenhumaTransacao = () => {
    prisma.transacao.findMany.mockResolvedValue([]);
    prisma.transacao.count.mockResolvedValue(0);
};

describe('challengeService (PULSO-TASK-263)', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
        xpService.concederXp.mockResolvedValue({ xp: 100 });
        prisma.desafioMensal.findUnique.mockResolvedValue(null);
        prisma.desafioMensal.findFirst.mockResolvedValue(null);
        prisma.desafioMensal.findMany.mockResolvedValue([]);
        prisma.desafioMensal.create.mockImplementation(async ({ data }) => ({ id: 'novo', ...data, status: 'ATIVO', atual: 0, progresso: 0 }));
        prisma.desafioMensal.update.mockImplementation(async ({ where, data }) => desafio({ id: where.id, ...data }));
        prisma.sequencia.findUnique.mockResolvedValue({ xp: 0 });
        prisma.diaAtivo.findMany.mockResolvedValue([]);
        prisma.diaAtivo.count.mockResolvedValue(0);
        prisma.quizDiario.findMany.mockResolvedValue([]);
        prisma.quizDiario.count.mockResolvedValue(0);
        prisma.orcamento.findMany.mockResolvedValue([]);
        prisma.meta.findMany.mockResolvedValue([]);
        prisma.divida.findMany.mockResolvedValue([]);
        prisma.categoria.findMany.mockResolvedValue([]);
        nenhumaTransacao();
    });

    describe('obterOuGerarDesafio', () => {
        it('módulo desligado: não gera', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(service.obterOuGerarDesafio('u1', { hoje: HOJE })).resolves.toBeNull();
            expect(prisma.desafioMensal.create).not.toHaveBeenCalled();
        });

        it('usuário sem histórico recebe DIAS_ATIVOS fácil (100 XP)', async () => {
            const gerado = await service.obterOuGerarDesafio('u1', { hoje: HOJE });
            expect(prisma.desafioMensal.create).toHaveBeenCalledTimes(1);
            expect(gerado).toMatchObject({
                usuarioId: 'u1',
                mes: 12,
                ano: 2026,
                modelo: 'DIAS_ATIVOS',
                dificuldade: 'FACIL',
                recompensaXp: 100,
                alvo: 15,
            });
        });

        it('gerar duas vezes no mês devolve o mesmo desafio', async () => {
            const existente = desafio();
            prisma.desafioMensal.findUnique.mockResolvedValue(existente);
            await expect(service.obterOuGerarDesafio('u1', { hoje: HOJE })).resolves.toBe(existente);
            expect(prisma.desafioMensal.create).not.toHaveBeenCalled();
        });

        it('corrida entre duas gerações: a segunda lê a que ganhou', async () => {
            const vencedor = desafio({ id: 'vencedor' });
            prisma.desafioMensal.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce(vencedor);
            prisma.desafioMensal.create.mockRejectedValue({ code: 'P2002' });
            await expect(service.obterOuGerarDesafio('u1', { hoje: HOJE })).resolves.toBe(vencedor);
        });

        it('propaga erros inesperados da criação', async () => {
            prisma.desafioMensal.create.mockRejectedValue(new Error('banco fora'));
            await expect(service.obterOuGerarDesafio('u1', { hoje: HOJE })).rejects.toThrow('banco fora');
        });

        it('usa o histórico: elo Ouro com categoria variável gera REDUZIR_CATEGORIA médio', async () => {
            prisma.sequencia.findUnique.mockResolvedValue({ xp: 2800 });
            const dataDe = (mes) => new Date(`${mes}-10T15:00:00.000Z`);
            prisma.transacao.findMany.mockResolvedValue(
                ['2026-09', '2026-10', '2026-11'].flatMap((mes) => [
                    { tipo: 'DESPESA', valor: '400', data: dataDe(mes), categoriaId: 'c1', recorrente: false, paiId: null },
                    { tipo: 'RECEITA', valor: '3000', data: dataDe(mes), categoriaId: null, recorrente: false, paiId: null },
                ])
            );
            prisma.categoria.findMany.mockResolvedValue([{ id: 'c1', nome: 'Delivery' }]);
            const gerado = await service.obterOuGerarDesafio('u1', { hoje: HOJE });
            expect(gerado).toMatchObject({
                modelo: 'REDUZIR_CATEGORIA',
                dificuldade: 'MEDIO',
                recompensaXp: 200,
                alvo: 340,
                titulo: 'Gaste 15% menos em Delivery',
            });
            expect(gerado.criterio).toMatchObject({ categoriaId: 'c1', pct: 15 });
        });

        it('não repete o modelo do mês anterior', async () => {
            prisma.desafioMensal.findFirst.mockResolvedValue({ modelo: 'REDUZIR_CATEGORIA' });
            prisma.meta.findMany.mockResolvedValue([{ valorAlvo: '5000', valorAtual: '0' }]);
            const dataDe = (mes) => new Date(`${mes}-10T15:00:00.000Z`);
            prisma.transacao.findMany.mockResolvedValue(
                ['2026-09', '2026-10', '2026-11'].flatMap((mes) => [
                    { tipo: 'DESPESA', valor: '400', data: dataDe(mes), categoriaId: 'c1', recorrente: false, paiId: null },
                    { tipo: 'RECEITA', valor: '3000', data: dataDe(mes), categoriaId: null, recorrente: false, paiId: null },
                ])
            );
            prisma.categoria.findMany.mockResolvedValue([{ id: 'c1', nome: 'Delivery' }]);
            const gerado = await service.obterOuGerarDesafio('u1', { hoje: HOJE });
            expect(gerado.modelo).toBe('APORTAR_META');
        });
    });

    describe('medição por modelo', () => {
        const medir = (modelo, extra = {}, hoje = HOJE) =>
            service.medirDesafio(desafio({ modelo, criterio: { categoriaId: 'c1' }, ...extra }), { hoje });

        it('REDUZIR_CATEGORIA soma a despesa da categoria no mês', async () => {
            prisma.transacao.aggregate.mockResolvedValue({ _sum: { valor: '300.5' } });
            await expect(medir('REDUZIR_CATEGORIA', { alvo: '340' })).resolves.toMatchObject({ atual: 300.5, perdido: false });
            const where = prisma.transacao.aggregate.mock.calls[0][0].where.AND[0];
            expect(where).toMatchObject({ usuarioId: 'u1', tipo: 'DESPESA', categoriaId: 'c1' });
        });

        it('ORCAMENTO_EM_DIA compara gasto e limite por categoria', async () => {
            prisma.orcamento.findMany.mockResolvedValue([
                { categoriaId: 'a', limiteValor: '100' },
                { categoriaId: 'b', limiteValor: '100' },
            ]);
            prisma.transacao.groupBy.mockResolvedValue([
                { categoriaId: 'a', _sum: { valor: '40' } },
                { categoriaId: 'b', _sum: { valor: '140' } },
            ]);
            await expect(medir('ORCAMENTO_EM_DIA', { alvo: '2' })).resolves.toMatchObject({ atual: 1, alvo: 2, perdido: true });
        });

        it('ORCAMENTO_EM_DIA sem orçamentos no mês não consulta gastos', async () => {
            await expect(medir('ORCAMENTO_EM_DIA', { alvo: '2' })).resolves.toMatchObject({ atingido: false });
            expect(prisma.transacao.groupBy).not.toHaveBeenCalled();
        });

        it('DIAS_ATIVOS conta os dias ativos do mês', async () => {
            prisma.diaAtivo.count.mockResolvedValue(9);
            await expect(medir('DIAS_ATIVOS')).resolves.toMatchObject({ atual: 9, progresso: 60 });
        });

        it('GUARDAR_RECEITA usa receitas e despesas do mês', async () => {
            prisma.transacao.groupBy.mockResolvedValue([
                { tipo: 'RECEITA', _sum: { valor: '5000' } },
                { tipo: 'DESPESA', _sum: { valor: '4000' } },
            ]);
            await expect(medir('GUARDAR_RECEITA', { alvo: '10' })).resolves.toMatchObject({ atual: 20, situacao: 'CUMPRINDO' });
        });

        it('APORTAR_META soma aportes das metas do usuário', async () => {
            prisma.aporteMeta.aggregate.mockResolvedValue({ _sum: { valor: '80' } });
            await expect(medir('APORTAR_META', { alvo: '150' })).resolves.toMatchObject({ atual: 80 });
            expect(prisma.aporteMeta.aggregate.mock.calls[0][0].where.meta).toEqual({ usuarioId: 'u1' });
        });

        it('DIAS_SEM_GASTO só conta dias encerrados (hoje fica de fora) e todos quando o mês fechou', async () => {
            prisma.transacao.findMany.mockResolvedValue([
                { data: new Date('2026-12-02T15:00:00.000Z') },
                { data: new Date('2026-12-03T15:00:00.000Z') },
            ]);
            // dias 1..14 encerrados, 2 e 3 com gasto => 12 sem gasto
            await expect(medir('DIAS_SEM_GASTO', { alvo: '4' })).resolves.toMatchObject({ atual: 12, atingido: true });
            // mês fechado: 31 dias - 2
            await expect(medir('DIAS_SEM_GASTO', { alvo: '4' }, '2027-01-02')).resolves.toMatchObject({ atual: 29 });
        });

        it('QUIZ_DO_MES conta quizzes concluídos', async () => {
            prisma.quizDiario.count.mockResolvedValue(21);
            await expect(medir('QUIZ_DO_MES', { alvo: '20' })).resolves.toMatchObject({ atual: 21, atingido: true });
            expect(prisma.quizDiario.count.mock.calls[0][0].where).toMatchObject({ status: 'CONCLUIDO' });
        });

        it('QUITAR_PARCELA só conta pagamentos dentro do prazo', async () => {
            prisma.pagamentoDivida.findMany.mockResolvedValue([
                { dataPagamento: new Date('2026-12-05T15:00:00.000Z'), divida: { prazoDevolucao: new Date('2026-12-10T15:00:00.000Z') } },
                { dataPagamento: new Date('2026-12-12T15:00:00.000Z'), divida: { prazoDevolucao: new Date('2026-12-10T15:00:00.000Z') } },
                { dataPagamento: new Date('2026-12-12T15:00:00.000Z'), divida: { prazoDevolucao: null } },
            ]);
            await expect(medir('QUITAR_PARCELA', { alvo: '2' })).resolves.toMatchObject({ atual: 2, atingido: true });
        });
    });

    describe('conclusão', () => {
        it('atualizarProgresso conclui e paga o XP uma vez só', async () => {
            prisma.desafioMensal.findUnique
                .mockResolvedValueOnce(desafio({ modelo: 'DIAS_ATIVOS' }))
                .mockResolvedValueOnce(desafio({ status: 'CONCLUIDO', concluido: true }));
            prisma.diaAtivo.count.mockResolvedValue(15);
            prisma.desafioMensal.updateMany.mockResolvedValue({ count: 1 });

            const resultado = await service.atualizarProgresso('u1', 'TRANSACAO', { hoje: HOJE });
            expect(resultado.desafio.status).toBe('CONCLUIDO');
            expect(xpService.concederXp).toHaveBeenCalledWith('u1', {
                origem: 'DESAFIO',
                xp: 100,
                referenciaId: 'd1',
                descricao: 'Desafio concluído: Fique ativo em 15 dias',
            });
            expect(notificationService.criarNotificacao).toHaveBeenCalledWith(
                'u1',
                expect.objectContaining({ tipo: 'CONQUISTA', titulo: 'Desafio concluído!' })
            );
            expect(conquistasService.avaliarEvento).toHaveBeenCalledWith('u1', 'DESAFIO');
        });

        it('já concluído por outra chamada: não paga de novo', async () => {
            prisma.desafioMensal.findUnique.mockResolvedValue(desafio());
            prisma.diaAtivo.count.mockResolvedValue(20);
            prisma.desafioMensal.updateMany.mockResolvedValue({ count: 0 });
            await service.atualizarProgresso('u1', 'QUIZ', { hoje: HOJE });
            expect(xpService.concederXp).not.toHaveBeenCalled();
            expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
            expect(conquistasService.avaliarEvento).not.toHaveBeenCalled();
        });
    });

    describe('atualizarProgresso', () => {
        it('módulo desligado: não atualiza', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(service.atualizarProgresso('u1', 'TRANSACAO', { hoje: HOJE })).resolves.toBeNull();
            expect(prisma.desafioMensal.findUnique).not.toHaveBeenCalled();
        });

        it('sem desafio no mês ou já finalizado: nada a fazer', async () => {
            await expect(service.atualizarProgresso('u1', 'TRANSACAO', { hoje: HOJE })).resolves.toBeNull();
            prisma.desafioMensal.findUnique.mockResolvedValue(desafio({ status: 'CONCLUIDO' }));
            await expect(service.atualizarProgresso('u1', 'TRANSACAO', { hoje: HOJE })).resolves.toBeNull();
        });

        it('evento que o modelo não escuta é ignorado', async () => {
            prisma.desafioMensal.findUnique.mockResolvedValue(desafio({ modelo: 'APORTAR_META' }));
            await expect(service.atualizarProgresso('u1', 'QUIZ', { hoje: HOJE })).resolves.toBeNull();
            expect(prisma.aporteMeta.aggregate).not.toHaveBeenCalled();
        });

        it('grava o progresso novo sem concluir', async () => {
            prisma.desafioMensal.findUnique.mockResolvedValue(desafio());
            prisma.diaAtivo.count.mockResolvedValue(6);
            await service.atualizarProgresso('u1', 'TRANSACAO', { hoje: HOJE });
            expect(prisma.desafioMensal.update).toHaveBeenCalledWith({
                where: { id: 'd1' },
                data: { atual: 6, alvo: 15, progresso: 40 },
            });
            expect(xpService.concederXp).not.toHaveBeenCalled();
        });

        it('não regrava quando nada mudou', async () => {
            prisma.desafioMensal.findUnique.mockResolvedValue(desafio({ atual: '6', progresso: '40' }));
            prisma.diaAtivo.count.mockResolvedValue(6);
            await service.atualizarProgresso('u1', 'TRANSACAO', { hoje: HOJE });
            expect(prisma.desafioMensal.update).not.toHaveBeenCalled();
        });
    });

    describe('fechamento do mês', () => {
        it('mês fechado sem cumprir vira NAO_CONCLUIDO, sem XP nem penalidade', async () => {
            prisma.desafioMensal.findMany.mockResolvedValue([desafio({ mes: 11 })]);
            prisma.diaAtivo.count.mockResolvedValue(4);
            await expect(service.fecharPendentes('u1', { hoje: '2026-12-01' })).resolves.toBe(1);
            expect(prisma.desafioMensal.update).toHaveBeenCalledWith({
                where: { id: 'd1' },
                data: { atual: 4, alvo: 15, progresso: 26.67, status: 'NAO_CONCLUIDO' },
            });
            expect(xpService.concederXp).not.toHaveBeenCalled();
        });

        it('desafio de limite cumprido conclui no fechamento', async () => {
            prisma.desafioMensal.findMany.mockResolvedValue([
                desafio({ mes: 11, modelo: 'REDUZIR_CATEGORIA', criterio: { categoriaId: 'c1' }, alvo: '340', recompensaXp: 200 }),
            ]);
            prisma.transacao.aggregate.mockResolvedValue({ _sum: { valor: '300' } });
            prisma.desafioMensal.updateMany.mockResolvedValue({ count: 1 });
            prisma.desafioMensal.findUnique.mockResolvedValue(desafio({ status: 'CONCLUIDO' }));
            await service.fecharPendentes('u1', { hoje: '2026-12-01' });
            expect(xpService.concederXp).toHaveBeenCalledWith('u1', expect.objectContaining({ xp: 200, origem: 'DESAFIO' }));
        });

        it('desafio de limite não conclui antes do fim do mês', async () => {
            prisma.desafioMensal.findUnique.mockResolvedValue(
                desafio({ modelo: 'REDUZIR_CATEGORIA', criterio: { categoriaId: 'c1' }, alvo: '340' })
            );
            prisma.transacao.aggregate.mockResolvedValue({ _sum: { valor: '0' } });
            await service.atualizarProgresso('u1', 'TRANSACAO', { hoje: HOJE });
            expect(prisma.desafioMensal.updateMany).not.toHaveBeenCalled();
        });
    });

    describe('obterDesafioAtual e histórico', () => {
        it('módulo desligado: null', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(service.obterDesafioAtual('u1', { hoje: HOJE })).resolves.toBeNull();
        });

        it('gera, mede e devolve o desafio no formato da API', async () => {
            prisma.diaAtivo.count.mockResolvedValue(3);
            const resposta = await service.obterDesafioAtual('u1', { hoje: HOJE });
            expect(resposta).toMatchObject({
                modelo: 'DIAS_ATIVOS',
                titulo: 'Fique ativo em 15 dias',
                dificuldade: 'FACIL',
                recompensaXp: 100,
                unidade: 'DIAS',
                fechamento: false,
                alvo: 15,
                atual: 3,
                progresso: 20,
                status: 'ATIVO',
                situacao: 'NO_CAMINHO',
                diasRestantes: 16,
            });
        });

        it('histórico lista do mais novo ao mais antigo', async () => {
            prisma.desafioMensal.findMany.mockResolvedValue([
                desafio({ status: 'NAO_CONCLUIDO' }),
                desafio({ id: 'd0', mes: 11, status: 'CONCLUIDO', concluidoEm: new Date('2026-11-20T12:00:00Z') }),
            ]);
            const { ativa, desafios } = await service.listarHistorico('u1', { hoje: HOJE });
            expect(ativa).toBe(true);
            expect(desafios.map((d) => [d.id, d.situacao, d.diasRestantes])).toEqual([
                ['d1', 'NAO_CONCLUIDO', 0],
                ['d0', 'CONCLUIDO', 0],
            ]);
            expect(desafios[1].concluidoEm).toBe('2026-11-20T12:00:00.000Z');
        });

        it('histórico com módulo desligado vem vazio', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(service.listarHistorico('u1')).resolves.toEqual({ ativa: false, desafios: [] });
        });
    });

    describe('job diário', () => {
        it('fecha o mês anterior, gera o novo e conta o resultado; falha de um usuário não para os outros', async () => {
            prisma.usuario.findMany.mockResolvedValue([{ id: 'u1' }, { id: 'u2' }]);
            prisma.desafioMensal.findMany.mockResolvedValue([]);
            prisma.desafioMensal.findUnique
                .mockResolvedValueOnce(null) // u1: não existe
                .mockRejectedValueOnce(new Error('falhou')); // u2
            const resumo = await service.executarJobDiario({ hoje: '2026-12-01' });
            expect(resumo).toEqual({ usuarios: 2, gerados: 1, fechados: 0, concluidos: 0, falhas: 1 });
        });

        it('conta os concluídos e anda em lotes', async () => {
            const lote = Array.from({ length: 100 }, (_, i) => ({ id: `u${String(i).padStart(3, '0')}` }));
            prisma.usuario.findMany.mockResolvedValueOnce(lote).mockResolvedValueOnce([]);
            prisma.desafioMensal.findMany.mockResolvedValue([]);
            prisma.desafioMensal.findUnique.mockResolvedValue(desafio({ status: 'CONCLUIDO' }));
            const resumo = await service.executarJobDiario({ hoje: HOJE });
            expect(resumo.usuarios).toBe(100);
            expect(prisma.usuario.findMany).toHaveBeenCalledTimes(2);
            expect(prisma.usuario.findMany.mock.calls[1][0]).toMatchObject({ cursor: { id: 'u099' }, skip: 1 });
        });
    });
});
