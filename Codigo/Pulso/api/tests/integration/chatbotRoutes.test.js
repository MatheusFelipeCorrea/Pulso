jest.mock('../../src/messaging', () => ({ getStatus: jest.fn(), publishOrRun: jest.fn() }));
jest.mock('../../src/realtime/socketServer', () => ({ getSocketStatus: jest.fn() }));
jest.mock('../../src/services/chatbot/chatbotService');
jest.mock('../../src/services/chatbot/chatConversationService');
jest.mock('../../src/services/chatbot/quickAddService');
jest.mock('../../src/services/chatbot/chatActionService');

const request = require('supertest');
const app = require('../../src/app');
const chatbotService = require('../../src/services/chatbot/chatbotService');
const chatConversationService = require('../../src/services/chatbot/chatConversationService');
const quickAddService = require('../../src/services/chatbot/quickAddService');
const chatActionService = require('../../src/services/chatbot/chatActionService');
const AppError = require('../../src/utils/appError');
const { signAccessToken } = require('../../src/utils/tokenUtils');

const USUARIO = { id: 'usuario-chat', email: 'chat@pulso.test', nome: 'Chat' };
const bearer = `Bearer ${signAccessToken(USUARIO)}`;
const agora = '2026-12-24T15:00:00.000Z';
const conversa = { id: 'c1', titulo: 'Oi', criadoEm: agora, atualizadoEm: agora };
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);

describe('Rotas do chatbot', () => {
    beforeEach(() => {
        chatConversationService.listarConversas.mockResolvedValue([conversa]);
        chatConversationService.criarConversa.mockResolvedValue(conversa);
        chatConversationService.renomearConversa.mockResolvedValue({ ...conversa, titulo: 'Novo' });
        chatConversationService.excluirConversa.mockResolvedValue();
        chatConversationService.buscarConversa.mockResolvedValue({ ...conversa, criadoEm: new Date(agora), atualizadoEm: new Date(agora) });
        chatConversationService.listarMensagens.mockResolvedValue([]);
        chatbotService.responder.mockResolvedValue({ conversa, mensagemUsuario: { id: 'm1' }, resposta: { id: 'm2' } });
        chatbotService.responderComCupom.mockResolvedValue({ conversa, mensagemUsuario: { id: 'm1' }, resposta: { id: 'm2' } });
        chatbotService.listarAtalhos.mockResolvedValue([{ id: 'saldo', rotulo: 'Meu saldo', mensagem: 'Qual é o meu saldo?' }]);
        quickAddService.confirmarPrevias.mockResolvedValue({ criados: 1, falhas: [], mensagem: { id: 'm2' } });
        quickAddService.desfazerUltimoLote.mockResolvedValue({ removidas: 1, mensagem: { id: 'm2' } });
        quickAddService.descartarPrevias.mockResolvedValue({ mensagem: { id: 'm2' } });
        chatActionService.confirmarAcao.mockResolvedValue({ mensagem: { id: 'm2' } });
    });

    it.each([
        ['get', '/api/chatbot/conversas'],
        ['post', '/api/chatbot/conversas'],
        ['get', '/api/chatbot/conversas/c1/mensagens'],
        ['patch', '/api/chatbot/conversas/c1'],
        ['delete', '/api/chatbot/conversas/c1'],
        ['post', '/api/chatbot/mensagens'],
        ['post', '/api/chatbot/cupom'],
        ['post', '/api/chatbot/lancamentos'],
        ['post', '/api/chatbot/lancamentos/desfazer'],
        ['post', '/api/chatbot/acoes/confirmar'],
        ['post', '/api/chatbot/acoes/descartar'],
        ['get', '/api/chatbot/atalhos'],
    ])('%s %s sem token responde 401', async (metodo, rota) => {
        expect((await request(app)[metodo](rota)).status).toBe(401);
    });

    describe('conversas', () => {
        it('lista as conversas do usuário do token', async () => {
            const res = await request(app).get('/api/chatbot/conversas').set('Authorization', bearer);
            expect(res.status).toBe(200);
            expect(res.body.conversas).toEqual([conversa]);
            expect(chatConversationService.listarConversas).toHaveBeenCalledWith(USUARIO.id);
        });

        it('cria (201), com título opcional validado', async () => {
            const ok = await request(app).post('/api/chatbot/conversas').set('Authorization', bearer).send({ titulo: 'Viagem' });
            expect(ok.status).toBe(201);
            expect(chatConversationService.criarConversa).toHaveBeenCalledWith(USUARIO.id, 'Viagem');
            const ruim = await request(app).post('/api/chatbot/conversas').set('Authorization', bearer).send({ titulo: 'x'.repeat(81) });
            expect(ruim.status).toBe(400);
        });

        it('limite de conversas vira 409', async () => {
            chatConversationService.criarConversa.mockRejectedValue(new AppError('Você já tem 50 conversas', 409));
            const res = await request(app).post('/api/chatbot/conversas').set('Authorization', bearer).send({});
            expect(res.status).toBe(409);
        });

        it('lista as mensagens com a conversa', async () => {
            const res = await request(app).get('/api/chatbot/conversas/c1/mensagens').set('Authorization', bearer);
            expect(res.status).toBe(200);
            expect(res.body).toMatchObject({ conversa: { id: 'c1' }, mensagens: [] });
            expect(chatConversationService.buscarConversa).toHaveBeenCalledWith(USUARIO.id, 'c1');
        });

        it('conversa de outro usuário responde 404', async () => {
            chatConversationService.buscarConversa.mockRejectedValue(new AppError('Conversa não encontrada', 404));
            chatConversationService.renomearConversa.mockRejectedValue(new AppError('Conversa não encontrada', 404));
            chatConversationService.excluirConversa.mockRejectedValue(new AppError('Conversa não encontrada', 404));
            expect((await request(app).get('/api/chatbot/conversas/alheia/mensagens').set('Authorization', bearer)).status).toBe(404);
            expect((await request(app).patch('/api/chatbot/conversas/alheia').set('Authorization', bearer).send({ titulo: 'x' })).status).toBe(404);
            expect((await request(app).delete('/api/chatbot/conversas/alheia').set('Authorization', bearer)).status).toBe(404);
        });

        it('renomeia (valida título) e exclui (204)', async () => {
            const ok = await request(app).patch('/api/chatbot/conversas/c1').set('Authorization', bearer).send({ titulo: 'Novo' });
            expect(ok.body.titulo).toBe('Novo');
            expect(chatConversationService.renomearConversa).toHaveBeenCalledWith(USUARIO.id, 'c1', 'Novo');
            expect((await request(app).patch('/api/chatbot/conversas/c1').set('Authorization', bearer).send({ titulo: '  ' })).status).toBe(400);

            const del = await request(app).delete('/api/chatbot/conversas/c1').set('Authorization', bearer);
            expect(del.status).toBe(204);
            expect(chatConversationService.excluirConversa).toHaveBeenCalledWith(USUARIO.id, 'c1');
        });
    });

    describe('mensagens', () => {
        it('envia usando só o usuário do token (um usuarioId no corpo é ignorado)', async () => {
            const res = await request(app)
                .post('/api/chatbot/mensagens')
                .set('Authorization', bearer)
                .send({ mensagem: '  qual meu saldo?  ', conversaId: 'c1', usuarioId: 'outro-usuario' });
            expect(res.status).toBe(201);
            expect(chatbotService.responder).toHaveBeenCalledWith(USUARIO.id, { mensagem: 'qual meu saldo?', conversaId: 'c1' });
        });

        it.each([[{}], [{ mensagem: '' }], [{ mensagem: '   ' }], [{ mensagem: 'x'.repeat(1001) }], [{ mensagem: 123 }]])('corpo inválido %j responde 400', async (corpo) => {
            const res = await request(app).post('/api/chatbot/mensagens').set('Authorization', bearer).send(corpo);
            expect(res.status).toBe(400);
            expect(chatbotService.responder).not.toHaveBeenCalled();
        });

        it('IA indisponível (503 do serviço) é repassada', async () => {
            chatbotService.responder.mockRejectedValue(new AppError('Indisponível', 503));
            expect((await request(app).post('/api/chatbot/mensagens').set('Authorization', bearer).send({ mensagem: 'oi' })).status).toBe(503);
        });
    });

    describe('lançamentos e ações', () => {
        it('confirma prévias com o corpo validado', async () => {
            const res = await request(app).post('/api/chatbot/lancamentos').set('Authorization', bearer).send({ conversaId: 'c1', mensagemId: 'm2', previaIds: ['p1'] });
            expect(res.status).toBe(200);
            expect(quickAddService.confirmarPrevias).toHaveBeenCalledWith(USUARIO.id, { conversaId: 'c1', mensagemId: 'm2', previaIds: ['p1'] });
        });

        it('não aceita valores no corpo (só ids) e valida os ids', async () => {
            const res = await request(app).post('/api/chatbot/lancamentos').set('Authorization', bearer).send({ conversaId: 'c1', mensagemId: 'm2', valor: 99999 });
            expect(res.status).toBe(400);
            expect((await request(app).post('/api/chatbot/acoes/confirmar').set('Authorization', bearer).send({ conversaId: 'c1', mensagemId: 'm2', valor: 1 })).status).toBe(400);
            expect((await request(app).post('/api/chatbot/lancamentos').set('Authorization', bearer).send({ conversaId: 'c1' })).status).toBe(400);
            expect(quickAddService.confirmarPrevias).not.toHaveBeenCalled();
        });

        it('mensagem de outro usuário responde 404', async () => {
            quickAddService.confirmarPrevias.mockRejectedValue(new AppError('Mensagem não encontrada', 404));
            const res = await request(app).post('/api/chatbot/lancamentos').set('Authorization', bearer).send({ conversaId: 'c1', mensagemId: 'alheia' });
            expect(res.status).toBe(404);
        });

        it('desfazer, confirmar ação e descartar usam o usuário do token', async () => {
            const alvo = { conversaId: 'c1', mensagemId: 'm2' };
            expect((await request(app).post('/api/chatbot/lancamentos/desfazer').set('Authorization', bearer).send(alvo)).status).toBe(200);
            expect(quickAddService.desfazerUltimoLote).toHaveBeenCalledWith(USUARIO.id, alvo);
            expect((await request(app).post('/api/chatbot/acoes/confirmar').set('Authorization', bearer).send(alvo)).status).toBe(200);
            expect(chatActionService.confirmarAcao).toHaveBeenCalledWith(USUARIO.id, alvo);
            expect((await request(app).post('/api/chatbot/acoes/descartar').set('Authorization', bearer).send(alvo)).status).toBe(200);
            expect(quickAddService.descartarPrevias).toHaveBeenCalledWith(USUARIO.id, alvo);
        });

        it('prazo de desfazer vencido responde 409', async () => {
            quickAddService.desfazerUltimoLote.mockRejectedValue(new AppError('O prazo de 24 horas terminou', 409));
            const res = await request(app).post('/api/chatbot/lancamentos/desfazer').set('Authorization', bearer).send({ conversaId: 'c1', mensagemId: 'm2' });
            expect(res.status).toBe(409);
        });
    });

    describe('atalhos', () => {
        it('devolve os atalhos do perfil', async () => {
            const res = await request(app).get('/api/chatbot/atalhos').set('Authorization', bearer);
            expect(res.body.atalhos).toHaveLength(1);
            expect(chatbotService.listarAtalhos).toHaveBeenCalledWith(USUARIO.id);
        });
    });

    describe('cupom (upload)', () => {
        it('recebe a imagem em memória e passa o buffer ao serviço', async () => {
            const res = await request(app)
                .post('/api/chatbot/cupom')
                .set('Authorization', bearer)
                .field('conversaId', 'c1')
                .attach('imagem', PNG, { filename: 'cupom.png', contentType: 'image/png' });
            expect(res.status).toBe(201);
            const chamada = chatbotService.responderComCupom.mock.calls[0];
            expect(chamada[0]).toBe(USUARIO.id);
            expect(chamada[1].conversaId).toBe('c1');
            expect(Buffer.isBuffer(chamada[1].arquivo.buffer)).toBe(true);
        });

        it('rejeita formato que não é imagem permitida (400)', async () => {
            const res = await request(app)
                .post('/api/chatbot/cupom')
                .set('Authorization', bearer)
                .attach('imagem', Buffer.from('%PDF-1.4'), { filename: 'cupom.pdf', contentType: 'application/pdf' });
            expect(res.status).toBe(400);
            expect(chatbotService.responderComCupom).not.toHaveBeenCalled();
        });

        it('rejeita foto acima de 5 MB (400)', async () => {
            const res = await request(app)
                .post('/api/chatbot/cupom')
                .set('Authorization', bearer)
                .attach('imagem', Buffer.alloc(5 * 1024 * 1024 + 10), { filename: 'grande.png', contentType: 'image/png' });
            expect(res.status).toBe(400);
            expect(res.body.message).toContain('5 MB');
        });

        it('sem arquivo o serviço decide (400 do serviço)', async () => {
            chatbotService.responderComCupom.mockRejectedValue(new AppError('Envie uma foto do cupom', 400));
            const res = await request(app).post('/api/chatbot/cupom').set('Authorization', bearer);
            expect(res.status).toBe(400);
        });

        it('duas fotos respondem 400 e a 6ª foto no minuto responde 429', async () => {
            const outro = `Bearer ${signAccessToken({ ...USUARIO, id: 'usuario-cupom' })}`;
            const duplo = await request(app)
                .post('/api/chatbot/cupom')
                .set('Authorization', outro)
                .attach('imagem', PNG, { filename: 'a.png', contentType: 'image/png' })
                .attach('imagem', PNG, { filename: 'b.png', contentType: 'image/png' });
            expect(duplo.status).toBe(400);
            let ultimo;
            for (let i = 0; i < 5; i += 1) {
                ultimo = await request(app)
                    .post('/api/chatbot/cupom')
                    .set('Authorization', outro)
                    .attach('imagem', PNG, { filename: 'c.png', contentType: 'image/png' });
            }
            expect(ultimo.status).toBe(429);
            expect(ultimo.body.message).toContain('Muitas fotos');
        });
    });

    it('atalhos têm freio por usuário', async () => {
        const outro = `Bearer ${signAccessToken({ ...USUARIO, id: 'usuario-atalhos' })}`;
        let ultimo;
        for (let i = 0; i < 31; i += 1) ultimo = await request(app).get('/api/chatbot/atalhos').set('Authorization', outro);
        expect(ultimo.status).toBe(429);
    });

    describe('limite de mensagens (20/min)', () => {
        it('a 21ª mensagem seguida responde 429', async () => {
            let ultimo;
            for (let i = 0; i < 21; i += 1) {
                 
                ultimo = await request(app).post('/api/chatbot/mensagens').set('Authorization', bearer).send({ mensagem: 'oi' });
            }
            expect(ultimo.status).toBe(429);
            expect(ultimo.body.message).toContain('Aguarde');
        });
    });
});
