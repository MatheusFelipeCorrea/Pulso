jest.mock('../../../../src/config/database', () => ({ meta: { findMany: jest.fn() } }));
jest.mock('../../../../src/services/metaService', () => ({ registrarAporte: jest.fn() }));
jest.mock('../../../../src/services/reminderService', () => ({ criarLembrete: jest.fn() }));
jest.mock('../../../../src/repositories/debtRepository', () => ({ listarAtivasComPagamentos: jest.fn() }));
jest.mock('../../../../src/utils/debtMapper', () => ({ mapDivida: jest.fn() }));
jest.mock('../../../../src/services/chatbot/chatConversationService', () => ({
    buscarMensagemDoAssistente: jest.fn(),
    atualizarMetadados: jest.fn(),
    reservarMetadados: jest.fn(),
}));

const prisma = require('../../../../src/config/database');
const metaService = require('../../../../src/services/metaService');
const reminderService = require('../../../../src/services/reminderService');
const debtRepository = require('../../../../src/repositories/debtRepository');
const { mapDivida } = require('../../../../src/utils/debtMapper');
const chatConversationService = require('../../../../src/services/chatbot/chatConversationService');
const {
    prepararAporte,
    prepararLembrete,
    confirmarAcao,
    consultarDividas,
    resolverPorNome,
} = require('../../../../src/services/chatbot/chatActionService');

const HOJE = '2026-12-24';
const METAS = [
    { id: 'm1', nome: 'Viagem', valorAlvo: '5000', valorAtual: '1000' },
    { id: 'm2', nome: 'Reserva de emergência', valorAlvo: '10000', valorAtual: '0' },
];

describe('chatActionService (PULSO-TASK-279, RN-183)', () => {
    describe('resolverPorNome', () => {
        const itens = [{ nome: 'Viagem Europa' }, { nome: 'Viagem Praia' }, { nome: 'Carro' }];
        it('nome exato, parecido, ambíguo e inexistente', () => {
            expect(resolverPorNome(itens, 'carro').item.nome).toBe('Carro');
            expect(resolverPorNome(itens, 'europa').item.nome).toBe('Viagem Europa');
            expect(resolverPorNome(itens, 'viagem').ambiguos).toEqual(['Viagem Europa', 'Viagem Praia']);
            expect(resolverPorNome(itens, 'moto').nenhum).toBe(true);
        });

        it('sem nome: único item é escolhido, vários viram pergunta', () => {
            expect(resolverPorNome([{ nome: 'Só' }], '').item.nome).toBe('Só');
            expect(resolverPorNome(itens, '').ambiguos).toHaveLength(3);
        });
    });

    describe('prepararAporte', () => {
        beforeEach(() => prisma.meta.findMany.mockResolvedValue(METAS));

        it('busca só metas ativas do próprio usuário e monta a ação pendente', async () => {
            const r = await prepararAporte('u1', { meta: 'viagem', valor: 200 }, { hoje: HOJE });
            expect(prisma.meta.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'u1', status: 'ATIVA' } }));
            expect(r.acao).toMatchObject({ tipo: 'APORTE', status: 'PENDENTE', metaId: 'm1', valor: 200, data: HOJE });
            expect(r.texto).toContain('R$');
            expect(r.texto).toContain('Viagem');
        });

        it('pede o valor quando falta ou é inválido', async () => {
            expect((await prepararAporte('u1', { meta: 'viagem', valor: 0 }, { hoje: HOJE })).texto).toContain('Quanto');
            expect((await prepararAporte('u1', { meta: 'viagem', valor: NaN }, { hoje: HOJE })).acao).toBeUndefined();
            expect((await prepararAporte('u1', { meta: 'viagem', valor: 99999999 }, { hoje: HOJE })).acao).toBeUndefined();
        });

        it('sem metas ativas', async () => {
            prisma.meta.findMany.mockResolvedValue([]);
            expect((await prepararAporte('u1', { meta: 'x', valor: 10 }, { hoje: HOJE })).texto).toContain('não tem metas ativas');
        });

        it('meta ambígua ou inexistente vira pergunta', async () => {
            const ambigua = await prepararAporte('u1', { meta: '', valor: 10 }, { hoje: HOJE });
            expect(ambigua.texto).toContain('Em qual meta');
            const nenhuma = await prepararAporte('u1', { meta: 'moto', valor: 10 }, { hoje: HOJE });
            expect(nenhuma.texto).toContain('Não achei');
            expect(nenhuma.acao).toBeUndefined();
        });

        it('não deixa passar do que falta para a meta', async () => {
            const r = await prepararAporte('u1', { meta: 'viagem', valor: 4500 }, { hoje: HOJE });
            expect(r.acao).toBeUndefined();
            expect(r.texto).toContain('passa do que falta');
        });
    });

    describe('prepararLembrete', () => {
        it('monta a ação com título limpo, data e valor', async () => {
            const r = await prepararLembrete('u1', { titulo: '  Pagar   a luz https://x.com ', data: '2026-12-30', valor: 120.5 });
            expect(r.acao).toEqual({ tipo: 'LEMBRETE', status: 'PENDENTE', titulo: 'Pagar a luz', valor: 120.5, dataVencimento: '2026-12-30' });
            expect(r.texto).toContain('30/12/2026');
        });

        it('valor é opcional', async () => {
            const r = await prepararLembrete('u1', { titulo: 'Aluguel', data: '2026-12-30', valor: null });
            expect(r.acao.valor).toBeNull();
        });

        it('pergunta o que falta', async () => {
            expect((await prepararLembrete('u1', { titulo: '', data: '2026-12-30' })).texto).toContain('Qual é o lembrete');
            expect((await prepararLembrete('u1', { titulo: 'Luz', data: 'dia 10' })).texto).toContain('Para quando');
            expect((await prepararLembrete('u1', { titulo: 'Luz', data: '2026-12-30', valor: -3 })).acao).toBeUndefined();
        });
    });

    describe('confirmarAcao', () => {
        const mensagem = (acao, extra = {}) => ({ id: 'a1', metadados: { tipo: 'aporte', acao }, ...extra });
        const atualizada = { id: 'a1', conversaId: 'c1', papel: 'assistant', conteudo: 'x', criadoEm: new Date(), metadados: { acao: { status: 'CONFIRMADA' } } };

        beforeEach(() => {
            chatConversationService.atualizarMetadados.mockResolvedValue(atualizada);
            chatConversationService.reservarMetadados.mockResolvedValue(true);
        });

        it('registra o aporte com os valores guardados no servidor', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(
                mensagem({ tipo: 'APORTE', status: 'PENDENTE', metaId: 'm1', valor: 200, data: HOJE })
            );
            metaService.registrarAporte.mockResolvedValue({ meta: { id: 'm1' }, aporte: { id: 'ap1' } });
            const r = await confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' });
            expect(metaService.registrarAporte).toHaveBeenCalledWith('u1', 'm1', { valor: 200, data: HOJE });
            expect(chatConversationService.atualizarMetadados).toHaveBeenCalledWith(
                'a1',
                expect.objectContaining({ acao: expect.objectContaining({ status: 'CONFIRMADA', referenciaId: 'ap1' }) })
            );
            expect(r.mensagem.id).toBe('a1');
        });

        it('cria o lembrete', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(
                mensagem({ tipo: 'LEMBRETE', status: 'PENDENTE', titulo: 'Luz', valor: null, dataVencimento: '2026-12-30' })
            );
            reminderService.criarLembrete.mockResolvedValue({ id: 'l1' });
            await confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' });
            expect(reminderService.criarLembrete).toHaveBeenCalledWith('u1', {
                titulo: 'Luz',
                valor: undefined,
                dataVencimento: '2026-12-30',
                categoria: 'OUTRO',
            });
        });

        it('sem ação, já tratada ou desconhecida', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue({ id: 'a1', metadados: {} });
            await expect(confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' })).rejects.toMatchObject({ statusCode: 404 });

            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagem({ tipo: 'APORTE', status: 'CONFIRMADA' }));
            await expect(confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' })).rejects.toMatchObject({ statusCode: 409 });

            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagem({ tipo: 'OUTRA', status: 'PENDENTE' }));
            await expect(confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' })).rejects.toMatchObject({ statusCode: 400 });
        });

        it('trava confirmação em paralelo e libera depois de falha', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(
                mensagem({ tipo: 'APORTE', status: 'PENDENTE', metaId: 'm1', valor: 10, data: HOJE })
            );
            let liberar;
            metaService.registrarAporte.mockImplementationOnce(() => new Promise((resolve) => (liberar = resolve)));
            const primeira = confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' });
            await new Promise((resolve) => setImmediate(resolve));
            await expect(confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' })).rejects.toMatchObject({ statusCode: 409 });
            liberar({ id: 'ap1' });
            await primeira;

            metaService.registrarAporte.mockRejectedValueOnce(new Error('falhou'));
            await expect(confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' })).rejects.toThrow('falhou');
            metaService.registrarAporte.mockResolvedValueOnce({ id: 'ap2' });
            await expect(confirmarAcao('u1', { conversaId: 'c1', mensagemId: 'a1' })).resolves.toBeDefined();
        });
    });

    describe('consultarDividas', () => {
        const divida = (nomePessoa, direcao, valorRestante, prazoDevolucao = null) => ({ nomePessoa, direcao, valorRestante, prazoDevolucao, quitada: false });

        beforeEach(() => {
            debtRepository.listarAtivasComPagamentos.mockResolvedValue([1, 2, 3]);
            mapDivida
                .mockReturnValueOnce(divida('João', 'ME_DEVEM', '100.00', '2027-01-10T00:00:00.000Z'))
                .mockReturnValueOnce(divida('Maria', 'EU_DEVO', '50.50'))
                .mockReturnValueOnce({ ...divida('Pedro', 'ME_DEVEM', '0.00'), quitada: false });
        });

        it('resume em aberto e ignora saldo zerado', async () => {
            const r = await consultarDividas('u1');
            expect(debtRepository.listarAtivasComPagamentos).toHaveBeenCalledWith('u1');
            expect(r.dividas).toMatchObject({ quantidade: 2, totalMeDevem: 100, totalEuDevo: 50.5 });
            expect(r.dividas.itens[0]).toEqual({ pessoa: 'João', direcao: 'ME_DEVEM', valorRestante: 100, prazoDevolucao: '2027-01-10' });
            expect(r.texto).toContain('te devem R$');
            expect(r.texto).toContain('você deve R$');
        });

        it('filtra por direção e por pessoa', async () => {
            const direcao = await consultarDividas('u1', { direcao: 'EU_DEVO' });
            expect(direcao.dividas.itens.map((i) => i.pessoa)).toEqual(['Maria']);
        });

        it('pessoa sem dívida e sem nenhuma dívida', async () => {
            expect((await consultarDividas('u1', { pessoa: 'Zé' })).texto).toContain('Não encontrei');
            debtRepository.listarAtivasComPagamentos.mockResolvedValue([]);
            mapDivida.mockReset();
            expect((await consultarDividas('u1')).texto).toContain('não tem dívidas');
        });
    });
});
