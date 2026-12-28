jest.mock('../../../../src/config/database', () => ({
    insightAcao: { findUnique: jest.fn(), create: jest.fn(), updateMany: jest.fn(), deleteMany: jest.fn() },
    insightMensal: { findUnique: jest.fn() },
}));
jest.mock('../../../../src/services/budgetService', () => ({ obterStatusOrcamento: jest.fn(), adicionarOrcamento: jest.fn() }));
jest.mock('../../../../src/services/metaService', () => ({ criarMeta: jest.fn() }));
jest.mock('../../../../src/services/reminderService', () => ({ criarLembrete: jest.fn() }));
jest.mock('../../../../src/services/insights/insightGenerationService', () => ({ calcularPainelBase: jest.fn() }));

const prisma = require('../../../../src/config/database');
const budgetService = require('../../../../src/services/budgetService');
const metaService = require('../../../../src/services/metaService');
const reminderService = require('../../../../src/services/reminderService');
const { calcularPainelBase } = require('../../../../src/services/insights/insightGenerationService');
const { aplicarSugestao, dispensarSugestao } = require('../../../../src/services/insights/insightActionService');
const { deslocarMes } = require('../../../../src/services/insights/insightDates');
const { todayInTimezone } = require('../../../../src/utils/dateTimezone');

const MES = todayInTimezone().slice(0, 7);
const VENCIMENTO = `${deslocarMes(MES, 1)}-12`;

const ORCAMENTO = {
    chave: 'ORCAMENTO:c-ali',
    tipo: 'ORCAMENTO',
    acao: { tipo: 'ORCAMENTO', resumo: 'x', params: { categoriaId: 'c-ali', categoriaNome: 'Alimentação', limiteValor: 400 } },
};
const META = {
    chave: 'META:RESERVA',
    tipo: 'META',
    acao: { tipo: 'META', resumo: 'x', params: { nome: 'Reserva de Emergência', valorAlvo: 12000, prazoMeses: 12 } },
};
const LEMBRETE = {
    chave: 'LEMBRETE:netflix',
    tipo: 'LEMBRETE',
    acao: { tipo: 'LEMBRETE', resumo: 'x', params: { titulo: 'Revisar assinatura Netflix', dataVencimento: VENCIMENTO, valor: 39.9 } },
};
const DICA = { chave: 'GERAL:regra-1', tipo: 'GERAL', acao: null };

const guardarPainel = (sugestoes) => prisma.insightMensal.findUnique.mockResolvedValue({ payload: { semDados: false, sugestoes } });

describe('insightActionService', () => {
    let acoes;

    beforeEach(() => {
        acoes = new Map();
        prisma.insightAcao.findUnique.mockImplementation(async ({ where }) => {
            const linha = acoes.get(where.usuarioId_mesReferencia_chave.chave);
            return linha ? { ...linha } : null;
        });
        prisma.insightAcao.create.mockImplementation(async ({ data }) => {
            if (acoes.has(data.chave)) throw Object.assign(new Error('dup'), { code: 'P2002' });
            acoes.set(data.chave, { referenciaId: null, criadoEm: new Date(), ...data });
            return data;
        });
        prisma.insightAcao.updateMany.mockImplementation(async ({ where, data }) => {
            const linha = acoes.get(where.chave);
            if (!linha || linha.status !== where.status) return { count: 0 };
            acoes.set(where.chave, { ...linha, ...data });
            return { count: 1 };
        });
        prisma.insightAcao.deleteMany.mockImplementation(async ({ where }) => {
            if (acoes.get(where.chave)?.status !== where.status) return { count: 0 };
            acoes.delete(where.chave);
            return { count: 1 };
        });
        guardarPainel([ORCAMENTO, META, LEMBRETE, DICA]);
        calcularPainelBase.mockResolvedValue({ painel: { semDados: false }, contexto: { orcamento: [], metas: [] }, acionaveis: [] });
        budgetService.obterStatusOrcamento.mockResolvedValue({
            categorias: [{ categoriaId: 'c-laz', limiteValor: 200, rolloverAtivo: true }],
        });
        budgetService.adicionarOrcamento.mockResolvedValue({});
        metaService.criarMeta.mockResolvedValue({ id: 'meta-nova' });
        reminderService.criarLembrete.mockResolvedValue({ id: 'lembrete-novo' });
    });

    describe('aplicarSugestao', () => {
        it('orçamento: grava só o limite novo com o valor exibido no painel', async () => {
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: ORCAMENTO.chave });

            expect(budgetService.adicionarOrcamento).toHaveBeenCalledWith('usuario-1', {
                mesReferencia: `${MES}-01`,
                categoriaId: 'c-ali',
                limiteValor: 400,
            });
            expect(resposta).toEqual({ status: 'APLICADA', tipo: 'ORCAMENTO', referenciaId: 'c-ali', jaAplicada: false });
            expect(acoes.get(ORCAMENTO.chave)).toMatchObject({ status: 'APLICADA', referenciaId: 'c-ali' });
        });

        it('orçamento: recusa quando a categoria já ganhou limite nesse meio tempo', async () => {
            budgetService.obterStatusOrcamento.mockResolvedValue({ categorias: [{ categoriaId: 'c-ali', limiteValor: 500 }] });

            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: ORCAMENTO.chave })).rejects.toMatchObject({ statusCode: 409 });
            expect(budgetService.adicionarOrcamento).not.toHaveBeenCalled();
            expect(acoes.size).toBe(0);
        });

        it('meta: cria com prazo futuro de 12 meses e descrição de origem', async () => {
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: META.chave });
            const dados = metaService.criarMeta.mock.calls[0][1];

            expect(dados).toMatchObject({ nome: 'Reserva de Emergência', valorAlvo: 12000 });
            expect(dados.prazo > todayInTimezone()).toBe(true);
            expect(dados.prazo).toMatch(/^\d{4}-\d{2}-(0[1-9]|1\d|2[0-8])$/);
            expect(resposta).toMatchObject({ status: 'APLICADA', tipo: 'META', referenciaId: 'meta-nova' });
        });

        it('lembrete: cria com os parâmetros guardados pelo servidor', async () => {
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: LEMBRETE.chave });

            expect(reminderService.criarLembrete).toHaveBeenCalledWith('usuario-1', {
                titulo: 'Revisar assinatura Netflix',
                valor: 39.9,
                dataVencimento: VENCIMENTO,
                categoria: 'OUTRO',
            });
            expect(resposta.referenciaId).toBe('lembrete-novo');
        });

        it('é idempotente: já aplicada devolve o resultado anterior sem criar de novo', async () => {
            acoes.set(META.chave, { status: 'APLICADA', tipo: 'META', referenciaId: 'meta-antiga' });
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: META.chave });

            expect(resposta).toEqual({ status: 'APLICADA', tipo: 'META', referenciaId: 'meta-antiga', jaAplicada: true });
            expect(calcularPainelBase).not.toHaveBeenCalled();
            expect(metaService.criarMeta).not.toHaveBeenCalled();
        });

        it('duas aplicações simultâneas criam uma única meta (DEV-1-06)', async () => {
            const respostas = await Promise.all([
                aplicarSugestao('usuario-1', { mes: MES, chave: META.chave }),
                aplicarSugestao('usuario-1', { mes: MES, chave: META.chave }),
            ]);

            expect(metaService.criarMeta).toHaveBeenCalledTimes(1);
            expect(respostas.map((r) => r.jaAplicada)).toEqual([false, true]);
        });

        it('reserva feita por outra instância impede a criação', async () => {
            acoes.set(META.chave, { status: 'APLICANDO', tipo: 'META', criadoEm: new Date() });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: META.chave })).rejects.toMatchObject({ statusCode: 409 });
            expect(metaService.criarMeta).not.toHaveBeenCalled();
        });

        it('falha ao criar libera a reserva', async () => {
            metaService.criarMeta.mockRejectedValueOnce(new Error('falhou'));
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: META.chave })).rejects.toThrow('falhou');
            expect(acoes.has(META.chave)).toBe(false);
        });

        it('sugestão dispensada ainda pode ser aplicada depois', async () => {
            acoes.set(META.chave, { status: 'DISPENSADA', tipo: 'META', referenciaId: null });
            await aplicarSugestao('usuario-1', { mes: MES, chave: META.chave });

            expect(metaService.criarMeta).toHaveBeenCalled();
            expect(acoes.get(META.chave).status).toBe('APLICADA');
        });

        it('chave que não existe, painel sem dados ou chave sem ação resultam em 404', async () => {
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: 'ORCAMENTO:outra' })).rejects.toMatchObject({ statusCode: 404 });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: DICA.chave })).rejects.toMatchObject({ statusCode: 404 });

            calcularPainelBase.mockResolvedValue({ painel: { semDados: true } });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: ORCAMENTO.chave })).rejects.toMatchObject({ statusCode: 404 });
        });

        it('revalida pré-condições de meta e lembrete (DEV-1-15)', async () => {
            calcularPainelBase.mockResolvedValue({ painel: { semDados: false }, contexto: { orcamento: [], metas: [{ nome: 'Minha reserva' }] } });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: META.chave })).rejects.toMatchObject({ statusCode: 404 });

            guardarPainel([{ ...LEMBRETE, acao: { ...LEMBRETE.acao, params: { ...LEMBRETE.acao.params, dataVencimento: '2020-01-01' } } }]);
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: LEMBRETE.chave })).rejects.toMatchObject({ statusCode: 404 });
        });

        it('valida chave e mês', async () => {
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: 'DROP TABLE' })).rejects.toMatchObject({ statusCode: 400 });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: undefined })).rejects.toMatchObject({ statusCode: 400 });
            await expect(aplicarSugestao('usuario-1', { mes: '2099-01', chave: META.chave })).rejects.toMatchObject({ statusCode: 400 });
            await expect(aplicarSugestao('usuario-1', { mes: deslocarMes(MES, -1), chave: META.chave })).rejects.toMatchObject({ statusCode: 400 });
        });

        it('tipo de ação desconhecido é recusado', async () => {
            guardarPainel([{ chave: 'META:RESERVA', tipo: 'META', acao: { tipo: 'OUTRA', params: {} } }]);

            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: META.chave })).rejects.toMatchObject({ statusCode: 400 });
        });
    });

    describe('dispensarSugestao', () => {
        it('marca como dispensada', async () => {
            const resposta = await dispensarSugestao('usuario-1', { mes: MES, chave: DICA.chave });

            expect(resposta).toEqual({ status: 'DISPENSADA', tipo: 'GERAL', referenciaId: null });
            expect(acoes.get(DICA.chave)).toMatchObject({ tipo: 'GERAL', status: 'DISPENSADA' });
        });

        it('chave fora do painel guardado responde 404 (DEV-1-21)', async () => {
            await expect(dispensarSugestao('usuario-1', { mes: MES, chave: 'GERAL:inventada' })).rejects.toMatchObject({ statusCode: 404 });
            expect(acoes.size).toBe(0);
        });

        it('não desfaz uma sugestão já aplicada', async () => {
            acoes.set(META.chave, { status: 'APLICADA', tipo: 'META', referenciaId: 'meta-1' });
            const resposta = await dispensarSugestao('usuario-1', { mes: MES, chave: META.chave });

            expect(resposta).toMatchObject({ status: 'APLICADA', referenciaId: 'meta-1' });
            expect(prisma.insightAcao.create).not.toHaveBeenCalled();
        });

        it('dispensar junto com aplicar não sobrescreve APLICADA', async () => {
            await Promise.all([
                aplicarSugestao('usuario-1', { mes: MES, chave: META.chave }),
                dispensarSugestao('usuario-1', { mes: MES, chave: META.chave }),
            ]);
            expect(acoes.get(META.chave).status).toBe('APLICADA');
        });
    });
});
