jest.mock('../../../../src/config/database', () => ({
    categoria: { findMany: jest.fn() },
    mensagemChat: { findMany: jest.fn() },
}));
jest.mock('../../../../src/utils/logger', () => ({ info: jest.fn(), warn: jest.fn(), error: jest.fn() }));
jest.mock('../../../../src/services/transactionService', () => ({ criarTransacao: jest.fn(), excluirTransacao: jest.fn() }));
jest.mock('../../../../src/services/categoryService', () => ({ seedCategoriasPadrao: jest.fn() }));
jest.mock('../../../../src/services/categorySuggestionService', () => ({ sugerirCategoria: jest.fn() }));
jest.mock('../../../../src/services/chatbot/chatConversationService', () => ({
    buscarMensagemDoAssistente: jest.fn(),
    atualizarMetadados: jest.fn(),
    reservarMetadados: jest.fn(),
}));

const prisma = require('../../../../src/config/database');
const transactionService = require('../../../../src/services/transactionService');
const categoryService = require('../../../../src/services/categoryService');
const { sugerirCategoria } = require('../../../../src/services/categorySuggestionService');
const chatConversationService = require('../../../../src/services/chatbot/chatConversationService');
const {
    montarPrevias,
    textoDasPrevias,
    confirmarPrevias,
    descartarPrevias,
    desfazerUltimoLote,
    acharCategoria,
} = require('../../../../src/services/chatbot/quickAddService');

const HOJE = '2026-12-24';
const CATEGORIAS = [
    { id: 'c-ali', nome: 'Alimentação', tipo: 'DESPESA', grupoBeneficio: 'ALIMENTACAO' },
    { id: 'c-trans', nome: 'Transporte', tipo: 'DESPESA', grupoBeneficio: 'TRANSPORTE' },
    { id: 'c-lazer', nome: 'Lazer', tipo: 'DESPESA', grupoBeneficio: null },
    { id: 'c-out', nome: 'Outros', tipo: 'DESPESA', grupoBeneficio: null },
    { id: 'c-sal', nome: 'Salário', tipo: 'RECEITA', grupoBeneficio: null },
];

const previa = (extra = {}) => ({
    id: 'p1',
    tipo: 'DESPESA',
    valor: 45,
    descricao: 'Almoço',
    data: HOJE,
    categoriaId: 'c-ali',
    categoriaNome: 'Alimentação',
    recurso: 'DINHEIRO',
    status: 'PENDENTE',
    ...extra,
});

const mensagemDb = (metadados, id = 'a1') => ({ id, conversaId: 'c1', metadados });
const msgAtualizada = { id: 'a1', conversaId: 'c1', papel: 'assistant', conteudo: 'x', metadados: {}, criadoEm: new Date() };

describe('quickAddService (PULSO-TASK-275/277, RN-180/183)', () => {
    beforeEach(() => {
        prisma.categoria.findMany.mockResolvedValue(CATEGORIAS);
        sugerirCategoria.mockResolvedValue({ categoriaId: 'c-ali' });
        chatConversationService.atualizarMetadados.mockResolvedValue(msgAtualizada);
        chatConversationService.reservarMetadados.mockResolvedValue(true);
    });

    describe('acharCategoria', () => {
        it('exata, parcial e nome curto demais', () => {
            expect(acharCategoria(CATEGORIAS, 'alimentacao').id).toBe('c-ali');
            expect(acharCategoria(CATEGORIAS, 'Alimentação e bebidas').id).toBe('c-ali');
            expect(acharCategoria(CATEGORIAS, 'xy')).toBeNull();
            expect(acharCategoria(CATEGORIAS, null)).toBeNull();
        });
    });

    describe('montarPrevias', () => {
        it('monta prévia com categoria da IA e guarda o id só no servidor', async () => {
            const { previas } = await montarPrevias(
                'u1',
                [{ tipo: 'DESPESA', valor: 45.456, descricao: 'Almoço', categoria: 'Alimentação' }],
                { hoje: HOJE }
            );
            expect(prisma.categoria.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'u1' } }));
            expect(previas).toEqual([
                expect.objectContaining({ id: 'p1', valor: 45.46, data: HOJE, categoriaId: 'c-ali', categoriaNome: 'Alimentação', recurso: 'DINHEIRO', status: 'PENDENTE' }),
            ]);
        });

        it('sem categoria da IA usa a sugestão; sem sugestão cai em Outros', async () => {
            sugerirCategoria.mockResolvedValueOnce({ categoriaId: 'c-trans' });
            const a = await montarPrevias('u1', [{ tipo: 'DESPESA', valor: 20, descricao: 'uber' }], { hoje: HOJE });
            expect(a.previas[0].categoriaId).toBe('c-trans');

            sugerirCategoria.mockRejectedValueOnce(new Error('falhou'));
            const b = await montarPrevias('u1', [{ tipo: 'DESPESA', valor: 20, descricao: 'coisa' }], { hoje: HOJE });
            expect(b.previas[0].categoriaId).toBe('c-out');
        });

        it('sem nenhuma categoria alerta e não deixa confirmar', async () => {
            prisma.categoria.findMany.mockResolvedValue([{ id: 'c-sal', nome: 'Salário', tipo: 'RECEITA' }]);
            sugerirCategoria.mockResolvedValue({ categoriaId: null });
            const { previas } = await montarPrevias('u1', [{ tipo: 'DESPESA', valor: 20, descricao: 'x' }], { hoje: HOJE });
            expect(previas[0].categoriaId).toBeNull();
            expect(previas[0].aviso).toContain('Crie uma categoria');
        });

        it('usuário sem categorias recebe as padrão', async () => {
            prisma.categoria.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce(CATEGORIAS);
            const { previas } = await montarPrevias('u1', [{ tipo: 'RECEITA', valor: 1500, descricao: 'salário', categoria: 'Salário' }], { hoje: HOJE });
            expect(categoryService.seedCategoriasPadrao).toHaveBeenCalledWith('u1');
            expect(previas[0].categoriaId).toBe('c-sal');
        });

        it('benefício incompatível com a categoria volta para Dinheiro com aviso', async () => {
            const { previas } = await montarPrevias('u1', [{ tipo: 'DESPESA', valor: 30, descricao: 'cinema', categoria: 'Lazer', recurso: 'VR' }], { hoje: HOJE });
            expect(previas[0]).toMatchObject({ recurso: 'DINHEIRO' });
            expect(previas[0].aviso).toContain('Dinheiro');
        });

        it('benefício compatível é mantido', async () => {
            const { previas } = await montarPrevias('u1', [{ tipo: 'DESPESA', valor: 30, descricao: 'almoço', categoria: 'Alimentação', recurso: 'va' }], { hoje: HOJE });
            expect(previas[0].recurso).toBe('VA');
            expect(previas[0].aviso).toBeUndefined();
        });

        it('ajusta datas futuras e muito antigas para hoje e limpa a descrição', async () => {
            const { previas } = await montarPrevias(
                'u1',
                [
                    { tipo: 'DESPESA', valor: 10, descricao: 'a', data: '2027-01-30', categoria: 'Outros' },
                    { tipo: 'DESPESA', valor: 10, descricao: 'b', data: '2020-01-01', categoria: 'Outros' },
                    { tipo: 'DESPESA', valor: 10, descricao: 'veja https://x.com\u0007  tudo', data: '2026-12-01', categoria: 'Outros' },
                    { tipo: 'RECEITA', valor: 10, descricao: '', categoria: 'Salário' },
                ],
                { hoje: HOJE }
            );
            expect(previas.map((p) => p.data)).toEqual([HOJE, HOJE, '2026-12-01', HOJE]);
            expect(previas[2].descricao).toBe('veja tudo');
            expect(previas[3].descricao).toBe('Receita');
            expect(previas.map((p) => p.id)).toEqual(['p1', 'p2', 'p3', 'p4']);
        });

        it('rascunho inválido é descartado com aviso; lista vazia não consulta o banco', async () => {
            const { previas, avisos } = await montarPrevias('u1', [{ tipo: 'DESPESA', valor: -5 }, { tipo: 'XPTO', valor: 5 }], { hoje: HOJE });
            expect(previas).toEqual([]);
            expect(avisos).toHaveLength(2);
            prisma.categoria.findMany.mockClear();
            expect(await montarPrevias('u1', [], { hoje: HOJE })).toEqual({ previas: [], avisos: [] });
            expect(prisma.categoria.findMany).not.toHaveBeenCalled();
        });
    });

    describe('textoDasPrevias', () => {
        it('uma, várias e itens deixados de fora', () => {
            expect(textoDasPrevias([previa()])).toMatch(/^Entendi: Despesa de R\$\s45,00 \(Almoço\)\. Confira e confirme para registrar\.$/);
            const varias = textoDasPrevias([previa(), previa({ id: 'p2', tipo: 'RECEITA', valor: 1500, descricao: 'Salário' })], 2);
            expect(varias).toContain('Entendi 2 lançamentos');
            expect(varias).toMatch(/Receita de R\$\s1\.500,00/);
            expect(varias).toContain('deixei 2 de fora');
        });
    });

    describe('confirmarPrevias', () => {
        const alvo = { conversaId: 'c1', mensagemId: 'a1' };

        it('cria só o que o servidor guardou e registra o lote', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(
                mensagemDb({ tipo: 'lancamentos', previas: [previa(), previa({ id: 'p2', valor: 20, descricao: 'Uber', categoriaId: 'c-trans' })] })
            );
            transactionService.criarTransacao.mockResolvedValueOnce({ id: 't1' }).mockResolvedValueOnce({ id: 't2' });
            const r = await confirmarPrevias('u1', alvo);

            expect(chatConversationService.buscarMensagemDoAssistente).toHaveBeenCalledWith('u1', 'c1', 'a1');
            expect(transactionService.criarTransacao).toHaveBeenNthCalledWith(1, 'u1', {
                tipo: 'DESPESA',
                categoriaId: 'c-ali',
                recurso: 'DINHEIRO',
                valor: 45,
                descricao: 'Almoço',
                data: new Date(`${HOJE}T12:00:00.000Z`),
                recorrente: false,
            });
            expect(r).toMatchObject({ criados: 2, falhas: [] });
            const salvo = chatConversationService.atualizarMetadados.mock.calls[0][1];
            expect(salvo.previas.map((p) => p.status)).toEqual(['CONFIRMADA', 'CONFIRMADA']);
            expect(salvo.lote).toMatchObject({ transacaoIds: ['t1', 't2'], desfeito: false });
        });

        it('confirma só as prévias escolhidas', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa(), previa({ id: 'p2' })] }));
            transactionService.criarTransacao.mockResolvedValue({ id: 't1' });
            await confirmarPrevias('u1', { ...alvo, previaIds: ['p2'] });
            expect(transactionService.criarTransacao).toHaveBeenCalledTimes(1);
            const salvo = chatConversationService.atualizarMetadados.mock.calls[0][1];
            expect(salvo.previas.map((p) => p.status)).toEqual(['PENDENTE', 'CONFIRMADA']);
        });

        it('falha em um lançamento não impede os outros e é reportada', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa(), previa({ id: 'p2' }), previa({ id: 'p3', categoriaId: null, aviso: 'Sem categoria' })] }));
            transactionService.criarTransacao
                .mockRejectedValueOnce(Object.assign(new Error('Data futura'), { statusCode: 400 }))
                .mockResolvedValueOnce({ id: 't2' });
            const r = await confirmarPrevias('u1', alvo);
            expect(r.criados).toBe(1);
            expect(r.falhas).toEqual([
                { previaId: 'p1', mensagem: 'Data futura' },
                { previaId: 'p3', mensagem: 'Sem categoria' },
            ]);
        });

        it('erro inesperado vira mensagem genérica (sem vazar detalhe)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa()] }));
            transactionService.criarTransacao.mockRejectedValue(new Error('connection refused postgres://secret'));
            const r = await confirmarPrevias('u1', alvo);
            expect(r.falhas[0].mensagem).toBe('Não foi possível registrar este lançamento');
            expect(chatConversationService.atualizarMetadados.mock.calls[0][1].lote).toBeUndefined();
        });

        it('mensagem sem prévias (404) e sem pendentes (409)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({}));
            await expect(confirmarPrevias('u1', alvo)).rejects.toMatchObject({ statusCode: 404 });
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa({ status: 'CONFIRMADA' })] }));
            await expect(confirmarPrevias('u1', alvo)).rejects.toMatchObject({ statusCode: 409 });
        });

        it('mensagem de outro usuário não é encontrada (404 do serviço de conversas)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockRejectedValue(Object.assign(new Error('Mensagem não encontrada'), { statusCode: 404 }));
            await expect(confirmarPrevias('u2', alvo)).rejects.toMatchObject({ statusCode: 404 });
            expect(transactionService.criarTransacao).not.toHaveBeenCalled();
        });

        it('grava a data no mesmo dia em São Paulo (DEV-1-01)', async () => {
            const { formatDateOnly } = require('../../../../src/utils/dateTimezone');
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa({ data: '2026-12-01' })] }));
            transactionService.criarTransacao.mockResolvedValue({ id: 't1' });
            await confirmarPrevias('u1', alvo);
            expect(formatDateOnly(transactionService.criarTransacao.mock.calls[0][1].data)).toBe('2026-12-01');
        });

        it('reserva perdida no banco não grava nada (DEV-1-02)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa()] }));
            chatConversationService.reservarMetadados.mockResolvedValue(false);
            await expect(confirmarPrevias('u1', alvo)).rejects.toMatchObject({ statusCode: 409 });
            expect(transactionService.criarTransacao).not.toHaveBeenCalled();
        });

        it('reserva ativa de outro processo bloqueia e descartar respeita a trava (DEV-1-02)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(
                mensagemDb({ previas: [previa()], reserva: new Date().toISOString() })
            );
            await expect(descartarPrevias('u1', alvo)).rejects.toMatchObject({ statusCode: 409 });

            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa()] }));
            let liberar;
            transactionService.criarTransacao.mockImplementationOnce(() => new Promise((resolve) => (liberar = resolve)));
            const primeira = confirmarPrevias('u1', alvo);
            await new Promise((resolve) => setImmediate(resolve));
            await expect(descartarPrevias('u1', alvo)).rejects.toMatchObject({ statusCode: 409 });
            liberar({ id: 't1' });
            await primeira;
        });

        it('tenta de novo gravar os metadados depois de criar (DEV-1-02)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa()] }));
            transactionService.criarTransacao.mockResolvedValue({ id: 't1' });
            chatConversationService.atualizarMetadados.mockRejectedValueOnce(new Error('oscilou'));
            await expect(confirmarPrevias('u1', alvo)).resolves.toMatchObject({ criados: 1 });
            expect(chatConversationService.atualizarMetadados).toHaveBeenCalledTimes(2);
        });

        it('duplo clique: a segunda confirmação em paralelo é recusada', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({ previas: [previa()] }));
            let liberar;
            transactionService.criarTransacao.mockImplementationOnce(() => new Promise((resolve) => (liberar = resolve)));
            const primeira = confirmarPrevias('u1', alvo);
            await new Promise((resolve) => setImmediate(resolve));
            await expect(confirmarPrevias('u1', alvo)).rejects.toMatchObject({ statusCode: 409 });
            liberar({ id: 't1' });
            await expect(primeira).resolves.toMatchObject({ criados: 1 });
        });
    });

    describe('descartarPrevias', () => {
        it('marca prévias e ação pendentes como descartadas', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(
                mensagemDb({ previas: [previa(), previa({ id: 'p2', status: 'CONFIRMADA' })], acao: { tipo: 'APORTE', status: 'PENDENTE' } })
            );
            await descartarPrevias('u1', { conversaId: 'c1', mensagemId: 'a1' });
            const salvo = chatConversationService.atualizarMetadados.mock.calls[0][1];
            expect(salvo.previas.map((p) => p.status)).toEqual(['DESCARTADA', 'CONFIRMADA']);
            expect(salvo.acao.status).toBe('DESCARTADA');
        });

        it('mensagem só com texto não quebra', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb(null));
            await expect(descartarPrevias('u1', { conversaId: 'c1', mensagemId: 'a1' })).resolves.toBeDefined();
        });
    });

    describe('desfazerUltimoLote', () => {
        const agora = new Date('2026-12-24T18:00:00Z');
        const lote = (extra = {}) => ({ transacaoIds: ['t1', 't2'], confirmadoEm: '2026-12-24T12:00:00.000Z', desfeito: false, ...extra });
        const alvoMsg = (metadados) => mensagemDb({ previas: [previa({ status: 'CONFIRMADA' })], lote: lote(), ...metadados });
        const alvo = { conversaId: 'c1', mensagemId: 'a1' };

        beforeEach(() => {
            prisma.mensagemChat.findMany.mockResolvedValue([{ id: 'a1', metadados: { lote: lote() } }]);
        });

        it('exclui as transações do lote e marca como desfeito', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(alvoMsg());
            transactionService.excluirTransacao.mockResolvedValue();
            const r = await desfazerUltimoLote('u1', alvo, { agora });
            expect(transactionService.excluirTransacao).toHaveBeenCalledWith('u1', 't1');
            expect(transactionService.excluirTransacao).toHaveBeenCalledWith('u1', 't2');
            expect(r.removidas).toBe(2);
            const salvo = chatConversationService.atualizarMetadados.mock.calls[0][1];
            expect(salvo.lote.desfeito).toBe(true);
            expect(salvo.previas[0].status).toBe('DESFEITA');
        });

        it('transação já excluída em outra tela (404) é ignorada; outro erro sobe', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(alvoMsg());
            transactionService.excluirTransacao
                .mockRejectedValueOnce(Object.assign(new Error('x'), { statusCode: 404 }))
                .mockResolvedValueOnce();
            expect((await desfazerUltimoLote('u1', alvo, { agora })).removidas).toBe(1);

            transactionService.excluirTransacao.mockRejectedValueOnce(Object.assign(new Error('x'), { statusCode: 500 }));
            await expect(desfazerUltimoLote('u1', alvo, { agora })).rejects.toThrow('x');
        });

        it('sem lote (404), já desfeito (409), prazo vencido (409)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(mensagemDb({}));
            await expect(desfazerUltimoLote('u1', alvo, { agora })).rejects.toMatchObject({ statusCode: 404 });

            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(alvoMsg({ lote: lote({ desfeito: true }) }));
            await expect(desfazerUltimoLote('u1', alvo, { agora })).rejects.toMatchObject({ statusCode: 409 });

            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(alvoMsg());
            await expect(desfazerUltimoLote('u1', alvo, { agora: new Date('2026-12-26T00:00:00Z') })).rejects.toMatchObject({
                statusCode: 409,
                message: expect.stringContaining('24 horas'),
            });
        });

        it('não desfaz um lote anterior depois de desfazer o último (DEV-1-09)', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(alvoMsg());
            prisma.mensagemChat.findMany.mockResolvedValue([
                { id: 'a1', metadados: { lote: lote() } },
                { id: 'a9', metadados: { lote: lote({ confirmadoEm: '2026-12-24T14:00:00.000Z', desfeito: true }) } },
            ]);
            await expect(desfazerUltimoLote('u1', alvo, { agora })).rejects.toMatchObject({ statusCode: 409 });
            expect(prisma.mensagemChat.findMany.mock.calls[0][0].where.metadados).toEqual({
                path: ['lote', 'confirmadoEm'],
                gte: '2026-12-24T12:00:00.000Z',
            });
        });

        it('só o último lote do usuário pode ser desfeito', async () => {
            chatConversationService.buscarMensagemDoAssistente.mockResolvedValue(alvoMsg());
            prisma.mensagemChat.findMany.mockResolvedValue([
                { id: 'a1', metadados: { lote: lote() } },
                { id: 'a9', metadados: { lote: lote({ confirmadoEm: '2026-12-24T14:00:00.000Z' }) } },
            ]);
            await expect(desfazerUltimoLote('u1', alvo, { agora })).rejects.toMatchObject({ statusCode: 409 });
            expect(transactionService.excluirTransacao).not.toHaveBeenCalled();
            expect(prisma.mensagemChat.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ usuarioId: 'u1' }) }));
        });
    });
});
