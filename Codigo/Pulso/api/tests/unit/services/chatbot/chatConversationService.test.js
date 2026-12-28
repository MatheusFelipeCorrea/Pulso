jest.mock('../../../../src/config/database', () => ({
    conversaChat: { findMany: jest.fn(), findFirst: jest.fn(), count: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    mensagemChat: { findMany: jest.fn(), findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
}));

const prisma = require('../../../../src/config/database');
const service = require('../../../../src/services/chatbot/chatConversationService');
const { mapMensagem, mapConversa, mapMetadados, expiraEmDoLote } = require('../../../../src/services/chatbot/chatMessageMapper');

const agora = new Date('2026-12-24T15:00:00Z');
const conversa = { id: 'c1', titulo: 'Oi', criadoEm: agora, atualizadoEm: agora, usuarioId: 'u1' };

describe('chatConversationService (PULSO-TASK-270, RN-130)', () => {
    describe('tituloDaMensagem', () => {
        it('usa o texto, limpa espaços, corta em palavra e tem padrão', () => {
            expect(service.tituloDaMensagem('  qual   meu saldo? ')).toBe('qual meu saldo?');
            expect(service.tituloDaMensagem('')).toBe('Nova conversa');
            const longo = service.tituloDaMensagem('quero entender para onde foi todo o meu dinheiro nos últimos meses e como economizar');
            expect(longo.endsWith('…')).toBe(true);
            expect(longo.length).toBeLessThanOrEqual(60);
            expect(service.tituloDaMensagem('a'.repeat(80)).length).toBe(60);
        });
    });

    describe('conversas', () => {
        it('lista só as do usuário, mais recentes primeiro, sem expor o usuarioId', async () => {
            prisma.conversaChat.findMany.mockResolvedValue([conversa]);
            const lista = await service.listarConversas('u1');
            expect(prisma.conversaChat.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'u1' }, orderBy: { atualizadoEm: 'desc' } }));
            expect(lista[0]).toEqual({ id: 'c1', titulo: 'Oi', criadoEm: agora.toISOString(), atualizadoEm: agora.toISOString() });
        });

        it('cria com título cortado e respeita o limite de 50 (409)', async () => {
            prisma.conversaChat.count.mockResolvedValue(3);
            prisma.conversaChat.create.mockResolvedValue(conversa);
            await service.criarConversa('u1', 'x'.repeat(200));
            expect(prisma.conversaChat.create.mock.calls[0][0].data).toEqual({ usuarioId: 'u1', titulo: 'x'.repeat(80) });

            prisma.conversaChat.count.mockResolvedValue(50);
            await expect(service.criarConversa('u1')).rejects.toMatchObject({ statusCode: 409 });
        });

        it('conversa de outro usuário é 404 (nunca 403)', async () => {
            prisma.conversaChat.findFirst.mockResolvedValue(null);
            await expect(service.buscarConversa('u2', 'c1')).rejects.toMatchObject({ statusCode: 404 });
            expect(prisma.conversaChat.findFirst).toHaveBeenCalledWith({ where: { id: 'c1', usuarioId: 'u2' } });
            await expect(service.renomearConversa('u2', 'c1', 'x')).rejects.toMatchObject({ statusCode: 404 });
            await expect(service.excluirConversa('u2', 'c1')).rejects.toMatchObject({ statusCode: 404 });
            await expect(service.listarMensagens('u2', 'c1')).rejects.toMatchObject({ statusCode: 404 });
            expect(prisma.conversaChat.update).not.toHaveBeenCalled();
            expect(prisma.conversaChat.delete).not.toHaveBeenCalled();
        });

        it('renomeia e exclui a própria', async () => {
            prisma.conversaChat.findFirst.mockResolvedValue(conversa);
            prisma.conversaChat.update.mockResolvedValue({ ...conversa, titulo: 'Novo' });
            expect((await service.renomearConversa('u1', 'c1', '  Novo ')).titulo).toBe('Novo');
            expect(prisma.conversaChat.update.mock.calls[0][0].data).toEqual({ titulo: 'Novo' });
            await service.excluirConversa('u1', 'c1');
            expect(prisma.conversaChat.delete).toHaveBeenCalledWith({ where: { id: 'c1' } });
        });
    });

    describe('mensagens', () => {
        it('lista as da conversa do usuário em ordem cronológica', async () => {
            prisma.conversaChat.findFirst.mockResolvedValue(conversa);
            const m1 = { id: 'm1', conversaId: 'c1', papel: 'user', conteudo: 'oi', metadados: null, criadoEm: agora };
            prisma.mensagemChat.findMany.mockResolvedValue([{ ...m1, id: 'm2' }, m1]);
            const mensagens = await service.listarMensagens('u1', 'c1');
            expect(prisma.mensagemChat.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { usuarioId: 'u1', conversaId: 'c1' }, orderBy: { criadoEm: 'desc' } }));
            expect(mensagens[0]).toMatchObject({ id: 'm1', papel: 'user', metadados: null });
            expect(mensagens[1].id).toBe('m2');
        });

        it('últimas mensagens voltam da mais antiga para a mais nova', async () => {
            prisma.mensagemChat.findMany.mockResolvedValue([
                { papel: 'assistant', conteudo: 'b' },
                { papel: 'user', conteudo: 'a' },
            ]);
            const r = await service.ultimasMensagens('u1', 'c1', 2);
            expect(r.map((m) => m.conteudo)).toEqual(['a', 'b']);
            expect(prisma.mensagemChat.findMany).toHaveBeenCalledWith(expect.objectContaining({ take: 2, where: { usuarioId: 'u1', conversaId: 'c1' } }));
        });

        it('registrar grava e renova a conversa (30 dias)', async () => {
            prisma.mensagemChat.create.mockResolvedValue({ id: 'm1' });
            await service.registrarMensagem('u1', 'c1', { papel: 'user', conteudo: 'oi' });
            expect(prisma.mensagemChat.create.mock.calls[0][0].data).toEqual({ usuarioId: 'u1', conversaId: 'c1', papel: 'user', conteudo: 'oi' });
            expect(prisma.conversaChat.update).toHaveBeenCalledWith({ where: { id: 'c1' }, data: { atualizadoEm: expect.any(Date) } });

            await service.registrarMensagem('u1', 'c1', { papel: 'assistant', conteudo: 'x', metadados: { tipo: 'resposta' } });
            expect(prisma.mensagemChat.create.mock.calls[1][0].data.metadados).toEqual({ tipo: 'resposta' });
        });

        it('mensagem do assistente: filtra por usuário, conversa e papel', async () => {
            prisma.mensagemChat.findFirst.mockResolvedValue(null);
            await expect(service.buscarMensagemDoAssistente('u2', 'c1', 'm1')).rejects.toMatchObject({ statusCode: 404 });
            expect(prisma.mensagemChat.findFirst).toHaveBeenCalledWith({ where: { id: 'm1', usuarioId: 'u2', conversaId: 'c1', papel: 'assistant' } });

            prisma.mensagemChat.findFirst.mockResolvedValue({ id: 'm1' });
            expect(await service.buscarMensagemDoAssistente('u1', 'c1', 'm1')).toEqual({ id: 'm1' });
        });

        it('atualiza metadados', async () => {
            prisma.mensagemChat.update.mockResolvedValue({ id: 'm1' });
            await service.atualizarMetadados('m1', { a: 1 });
            expect(prisma.mensagemChat.update).toHaveBeenCalledWith({ where: { id: 'm1' }, data: { metadados: { a: 1 } } });
        });

        it('reserva metadados só se continuarem iguais', async () => {
            prisma.mensagemChat.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
            expect(await service.reservarMetadados('m1', { a: 1 }, { a: 2 })).toBe(true);
            expect(prisma.mensagemChat.updateMany).toHaveBeenCalledWith({
                where: { id: 'm1', metadados: { equals: { a: 1 } } },
                data: { metadados: { a: 2 } },
            });
            expect(await service.reservarMetadados('m1', null, { a: 2 })).toBe(false);
        });
    });

    describe('chatMessageMapper (RN-183: ids internos não saem)', () => {
        it('remove categoriaId das prévias, metaId/referenciaId da ação e transacaoIds do lote', () => {
            const metadados = mapMetadados({
                tipo: 'lancamentos',
                limitado: true,
                previas: [{ id: 'p1', valor: 10, categoriaId: 'cat-secreta', status: 'PENDENTE' }],
                acao: { tipo: 'APORTE', metaId: 'meta-secreta', referenciaId: 'ap-1', valor: 5 },
                lote: { transacaoIds: ['t1'], confirmadoEm: '2026-12-24T12:00:00.000Z', desfeito: false },
                videos: [{ titulo: 'v' }],
                links: [{ tema: 't' }],
                simulacao: { veredito: 'CABE' },
                dividas: { quantidade: 1 },
                atalhosOcultos: true,
            });
            const json = JSON.stringify(metadados);
            expect(json).not.toMatch(/cat-secreta|meta-secreta|ap-1|t1|transacaoIds|categoriaId/);
            expect(metadados.lote).toEqual({ confirmadoEm: '2026-12-24T12:00:00.000Z', expiraEm: '2026-12-25T12:00:00.000Z', desfeito: false });
            expect(metadados).toMatchObject({ tipo: 'lancamentos', limitado: true, atalhosOcultos: true, videos: [{ titulo: 'v' }] });
            expect(expiraEmDoLote({ confirmadoEm: '2026-12-24T12:00:00.000Z' })).toBe('2026-12-25T12:00:00.000Z');
        });

        it('metadados ausentes ou inválidos viram null; tipo padrão é resposta', () => {
            expect(mapMetadados(null)).toBeNull();
            expect(mapMetadados('texto')).toBeNull();
            expect(mapMetadados({})).toEqual({ tipo: 'resposta' });
        });

        it('mapMensagem e mapConversa não expõem usuarioId', () => {
            const m = mapMensagem({ id: 'm1', conversaId: 'c1', usuarioId: 'u1', papel: 'user', conteudo: 'oi', metadados: null, criadoEm: agora });
            expect(m).not.toHaveProperty('usuarioId');
            expect(mapConversa(conversa)).not.toHaveProperty('usuarioId');
        });
    });
});
