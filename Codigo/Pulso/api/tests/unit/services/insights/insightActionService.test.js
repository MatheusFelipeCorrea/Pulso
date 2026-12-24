jest.mock('../../../../src/config/database', () => ({
    insightAcao: { findUnique: jest.fn(), upsert: jest.fn() },
}));
jest.mock('../../../../src/services/budgetService', () => ({ obterStatusOrcamento: jest.fn(), salvarOrcamentos: jest.fn() }));
jest.mock('../../../../src/services/metaService', () => ({ criarMeta: jest.fn() }));
jest.mock('../../../../src/services/reminderService', () => ({ criarLembrete: jest.fn() }));
jest.mock('../../../../src/services/insights/insightGenerationService', () => ({ calcularPainelBase: jest.fn() }));

const prisma = require('../../../../src/config/database');
const budgetService = require('../../../../src/services/budgetService');
const metaService = require('../../../../src/services/metaService');
const reminderService = require('../../../../src/services/reminderService');
const { calcularPainelBase } = require('../../../../src/services/insights/insightGenerationService');
const { aplicarSugestao, dispensarSugestao } = require('../../../../src/services/insights/insightActionService');
const { todayInTimezone } = require('../../../../src/utils/dateTimezone');

const MES = todayInTimezone().slice(0, 7);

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
    acao: { tipo: 'LEMBRETE', resumo: 'x', params: { titulo: 'Revisar assinatura Netflix', dataVencimento: '2027-01-12', valor: 39.9 } },
};

describe('insightActionService', () => {
    beforeEach(() => {
        prisma.insightAcao.findUnique.mockResolvedValue(null);
        prisma.insightAcao.upsert.mockResolvedValue({});
        calcularPainelBase.mockResolvedValue({ painel: { semDados: false }, acionaveis: [ORCAMENTO, META, LEMBRETE] });
        budgetService.obterStatusOrcamento.mockResolvedValue({
            categorias: [{ categoriaId: 'c-laz', limiteValor: 200, rolloverAtivo: true }],
        });
        budgetService.salvarOrcamentos.mockResolvedValue({});
        metaService.criarMeta.mockResolvedValue({ id: 'meta-nova' });
        reminderService.criarLembrete.mockResolvedValue({ id: 'lembrete-novo' });
    });

    describe('aplicarSugestao', () => {
        it('orçamento: mantém os limites que já existem e acrescenta o novo', async () => {
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: ORCAMENTO.chave });

            expect(budgetService.salvarOrcamentos).toHaveBeenCalledWith('usuario-1', {
                mesReferencia: `${MES}-01`,
                limites: [
                    { categoriaId: 'c-laz', limiteValor: 200, rolloverAtivo: true },
                    { categoriaId: 'c-ali', limiteValor: 400, rolloverAtivo: false },
                ],
            });
            expect(resposta).toEqual({ status: 'APLICADA', tipo: 'ORCAMENTO', referenciaId: 'c-ali', jaAplicada: false });
            expect(prisma.insightAcao.upsert).toHaveBeenCalledWith(
                expect.objectContaining({ create: expect.objectContaining({ chave: ORCAMENTO.chave, status: 'APLICADA', referenciaId: 'c-ali' }) })
            );
        });

        it('orçamento: recusa quando a categoria já ganhou limite nesse meio tempo', async () => {
            budgetService.obterStatusOrcamento.mockResolvedValue({ categorias: [{ categoriaId: 'c-ali', limiteValor: 500 }] });

            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: ORCAMENTO.chave })).rejects.toMatchObject({ statusCode: 409 });
            expect(budgetService.salvarOrcamentos).not.toHaveBeenCalled();
            expect(prisma.insightAcao.upsert).not.toHaveBeenCalled();
        });

        it('meta: cria com prazo futuro de 12 meses e descrição de origem', async () => {
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: META.chave });
            const dados = metaService.criarMeta.mock.calls[0][1];

            expect(dados).toMatchObject({ nome: 'Reserva de Emergência', valorAlvo: 12000 });
            expect(dados.prazo > todayInTimezone()).toBe(true);
            expect(dados.prazo).toMatch(/^\d{4}-\d{2}-(0[1-9]|1\d|2[0-8])$/);
            expect(resposta).toMatchObject({ status: 'APLICADA', tipo: 'META', referenciaId: 'meta-nova' });
        });

        it('lembrete: cria com os parâmetros calculados pelo servidor', async () => {
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: LEMBRETE.chave });

            expect(reminderService.criarLembrete).toHaveBeenCalledWith('usuario-1', {
                titulo: 'Revisar assinatura Netflix',
                valor: 39.9,
                dataVencimento: '2027-01-12',
                categoria: 'OUTRO',
            });
            expect(resposta.referenciaId).toBe('lembrete-novo');
        });

        it('é idempotente: já aplicada devolve o resultado anterior sem criar de novo', async () => {
            prisma.insightAcao.findUnique.mockResolvedValue({ status: 'APLICADA', tipo: 'META', referenciaId: 'meta-antiga' });
            const resposta = await aplicarSugestao('usuario-1', { mes: MES, chave: META.chave });

            expect(resposta).toEqual({ status: 'APLICADA', tipo: 'META', referenciaId: 'meta-antiga', jaAplicada: true });
            expect(calcularPainelBase).not.toHaveBeenCalled();
            expect(metaService.criarMeta).not.toHaveBeenCalled();
        });

        it('sugestão dispensada ainda pode ser aplicada depois', async () => {
            prisma.insightAcao.findUnique.mockResolvedValue({ status: 'DISPENSADA', tipo: 'META', referenciaId: null });
            await aplicarSugestao('usuario-1', { mes: MES, chave: META.chave });

            expect(metaService.criarMeta).toHaveBeenCalled();
        });

        it('chave que não existe mais, painel sem dados ou chave sem ação resultam em 404', async () => {
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: 'ORCAMENTO:outra' })).rejects.toMatchObject({ statusCode: 404 });

            calcularPainelBase.mockResolvedValue({ painel: { semDados: true } });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: ORCAMENTO.chave })).rejects.toMatchObject({ statusCode: 404 });

            calcularPainelBase.mockResolvedValue({ painel: { semDados: false }, acionaveis: [{ chave: 'GERAL:dica', tipo: 'GERAL', acao: null }] });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: 'GERAL:dica' })).rejects.toMatchObject({ statusCode: 404 });
        });

        it('valida chave e mês', async () => {
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: 'DROP TABLE' })).rejects.toMatchObject({ statusCode: 400 });
            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: undefined })).rejects.toMatchObject({ statusCode: 400 });
            await expect(aplicarSugestao('usuario-1', { mes: '2099-01', chave: META.chave })).rejects.toMatchObject({ statusCode: 400 });
        });

        it('tipo de ação desconhecido é recusado', async () => {
            calcularPainelBase.mockResolvedValue({
                painel: { semDados: false },
                acionaveis: [{ chave: 'META:RESERVA', tipo: 'META', acao: { tipo: 'OUTRA', params: {} } }],
            });

            await expect(aplicarSugestao('usuario-1', { mes: MES, chave: META.chave })).rejects.toMatchObject({ statusCode: 400 });
        });
    });

    describe('dispensarSugestao', () => {
        it('marca como dispensada', async () => {
            const resposta = await dispensarSugestao('usuario-1', { mes: MES, chave: 'GERAL:regra-1' });

            expect(resposta).toEqual({ status: 'DISPENSADA', tipo: 'GERAL', referenciaId: null });
            expect(prisma.insightAcao.upsert).toHaveBeenCalledWith(
                expect.objectContaining({ create: expect.objectContaining({ tipo: 'GERAL', status: 'DISPENSADA' }) })
            );
        });

        it('não desfaz uma sugestão já aplicada', async () => {
            prisma.insightAcao.findUnique.mockResolvedValue({ status: 'APLICADA', tipo: 'META', referenciaId: 'meta-1' });
            const resposta = await dispensarSugestao('usuario-1', { mes: MES, chave: META.chave });

            expect(resposta).toMatchObject({ status: 'APLICADA', referenciaId: 'meta-1' });
            expect(prisma.insightAcao.upsert).not.toHaveBeenCalled();
        });
    });
});
