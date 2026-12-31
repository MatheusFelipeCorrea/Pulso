jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/repositories/grupoRepository');
jest.mock('../../../src/services/tripDestinationImageService', () => ({
    attachCoverImage: jest.fn(async (meta) => meta),
}));
jest.mock('../../../src/services/grupoNotificationService', () => ({
    notificarGrupoAtividade: jest.fn(),
    notificarExclusaoGrupo: jest.fn(),
    notificarMetaGrupoAtingida: jest.fn(),
    nomeUsuarioNoGrupo: jest.fn(),
}));
jest.mock('../../../src/realtime/emitters', () => ({
    emitToGroup: jest.fn(),
    removeUserFromGroup: jest.fn(),
    clearGroupRoom: jest.fn(),
}));

const grupoRepository = require('../../../src/repositories/grupoRepository');
const grupoNotificationService = require('../../../src/services/grupoNotificationService');
const { emitToGroup, removeUserFromGroup } = require('../../../src/realtime/emitters');
const grupoService = require('../../../src/services/grupoService');

const membro = (usuarioId, papel, nome = usuarioId) => ({
    usuarioId,
    papel,
    entrouEm: new Date('2026-01-01T12:00:00.000Z'),
    usuario: { id: usuarioId, nome, urlAvatar: null },
});

const grupoBase = (overrides = {}) => ({
    id: 'grupo-1',
    nome: 'Viagem em grupo',
    descricao: null,
    codigoConvite: 'PULSO-X7K2M9QA',
    urlImagem: null,
    modoDivisao: 'PRETENSAO',
    criador: { id: 'admin', nome: 'Matheus', urlAvatar: null },
    membros: [membro('admin', 'ADMIN', 'Matheus'), membro('ana', 'MEMBRO', 'Ana')],
    viagens: [],
    metas: [],
    mensagens: [],
    criadoEm: new Date('2026-01-01T12:00:00.000Z'),
    atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
    ...overrides,
});

/** Simula o filtro de membro do repositório: só devolve o grupo para quem participa. */
const grupoVisivelPara = (grupo) => async (_id, usuarioId) =>
    grupo.membros.some((m) => m.usuarioId === usuarioId) ? grupo : null;

const membroDe = (grupo) => async (_grupoId, usuarioId) =>
    grupo.membros.find((m) => m.usuarioId === usuarioId) ?? null;

describe('grupoService — fluxos prometidos pela PULSO-FEAT-045 (PULSO-TASK-227)', () => {
    beforeEach(() => {
        grupoNotificationService.nomeUsuarioNoGrupo.mockImplementation(
            (grupo, usuarioId) => grupo.membros.find((m) => m.usuarioId === usuarioId)?.usuario.nome ?? 'Alguém'
        );
    });

    describe('criação e entrada por código', () => {
        it('cria o grupo com o criador como dono e código no formato PULSO-XXXXXXXX', async () => {
            grupoRepository.buscarPorCodigoConvite.mockResolvedValue(null);
            grupoRepository.criar.mockImplementation(async (dados) =>
                grupoBase({ ...dados, membros: [membro('admin', 'ADMIN', 'Matheus')] })
            );

            const grupo = await grupoService.criarGrupo('admin', { nome: '  Lisboa 2027 ' });

            const dados = grupoRepository.criar.mock.calls[0][0];
            expect(dados).toMatchObject({ nome: 'Lisboa 2027', criadorId: 'admin', descricao: null });
            expect(dados.codigoConvite).toMatch(grupoService.CODIGO_REGEX);
            expect(grupo.nome).toBe('Lisboa 2027');
        });

        it('código inválido ou inexistente responde 404 sem consultar membros', async () => {
            await expect(grupoService.entrarPorCodigo('bia', 'abc')).rejects.toMatchObject({
                statusCode: 404,
                message: 'Código inválido ou grupo não encontrado',
            });
            expect(grupoRepository.buscarPorCodigoConvite).not.toHaveBeenCalled();

            grupoRepository.buscarPorCodigoConvite.mockResolvedValue(null);
            await expect(grupoService.entrarPorCodigo('bia', 'pulso-zzzzzzzz')).rejects.toMatchObject({
                statusCode: 404,
            });
            expect(grupoRepository.buscarPorCodigoConvite).toHaveBeenCalledWith('PULSO-ZZZZZZZZ');
            expect(grupoRepository.adicionarMembro).not.toHaveBeenCalled();
        });

        it('novo usuário entra como MEMBRO e o grupo é avisado', async () => {
            const grupo = grupoBase();
            const comBia = grupoBase({ membros: [...grupo.membros, membro('bia', 'MEMBRO', 'Bia')] });
            grupoRepository.buscarPorCodigoConvite.mockResolvedValue(grupo);
            grupoRepository.buscarMembro.mockResolvedValue(null);
            grupoRepository.buscarPorId.mockResolvedValue(comBia);

            await grupoService.entrarPorCodigo('bia', ' pulso-x7k2m9qa ');

            expect(grupoRepository.adicionarMembro).toHaveBeenCalledWith('grupo-1', 'bia', 'MEMBRO');
            expect(grupoNotificationService.notificarGrupoAtividade).toHaveBeenCalledWith(
                comBia,
                'bia',
                'Bia entrou no grupo.'
            );
        });

        it('quem já é membro não é adicionado de novo', async () => {
            const grupo = grupoBase();
            grupoRepository.buscarPorCodigoConvite.mockResolvedValue(grupo);
            grupoRepository.buscarMembro.mockImplementation(membroDe(grupo));

            await grupoService.entrarPorCodigo('ana', 'PULSO-X7K2M9QA');

            expect(grupoRepository.adicionarMembro).not.toHaveBeenCalled();
        });
    });

    describe('membros (RN-113, RN-114)', () => {
        it('único admin não sai enquanto houver outros membros', async () => {
            grupoRepository.buscarPorId.mockImplementation(grupoVisivelPara(grupoBase()));

            await expect(grupoService.sairDoGrupo('admin', 'grupo-1')).rejects.toMatchObject({
                statusCode: 400,
                message: 'Transfira a administração antes de sair ou exclua o grupo',
            });
            expect(grupoRepository.removerMembro).not.toHaveBeenCalled();
        });

        it('remover alguém troca o código, para a pessoa não voltar com o antigo', async () => {
            const grupo = grupoBase();
            grupoRepository.buscarPorId.mockImplementation(grupoVisivelPara(grupo));
            grupoRepository.buscarMembro.mockImplementation(membroDe(grupo));
            grupoRepository.codigoConviteExiste.mockResolvedValue(false);

            await grupoService.removerMembroGrupo('admin', 'grupo-1', 'ana');

            expect(grupoRepository.removerMembro).toHaveBeenCalledWith('grupo-1', 'ana');
            const [id, dados] = grupoRepository.atualizar.mock.calls[0];
            expect(id).toBe('grupo-1');
            expect(dados.codigoConvite).toMatch(grupoService.CODIGO_REGEX);
            expect(dados.codigoConvite).not.toBe(grupo.codigoConvite);
        });

        it('último membro ao sair exclui o grupo', async () => {
            grupoRepository.buscarPorId.mockImplementation(
                grupoVisivelPara(grupoBase({ membros: [membro('admin', 'ADMIN')] }))
            );

            await grupoService.sairDoGrupo('admin', 'grupo-1');

            expect(grupoRepository.excluir).toHaveBeenCalledWith('grupo-1');
            expect(grupoRepository.removerMembro).not.toHaveBeenCalled();
            expect(removeUserFromGroup).toHaveBeenCalledWith('admin', 'grupo-1');
        });

        it('membro comum sai, perde a sala do chat e o grupo é avisado', async () => {
            grupoRepository.buscarPorId.mockImplementation(grupoVisivelPara(grupoBase()));

            await grupoService.sairDoGrupo('ana', 'grupo-1');

            expect(grupoRepository.removerMembro).toHaveBeenCalledWith('grupo-1', 'ana');
            expect(removeUserFromGroup).toHaveBeenCalledWith('ana', 'grupo-1');
            expect(grupoNotificationService.notificarGrupoAtividade).toHaveBeenCalledWith(
                expect.anything(),
                'ana',
                'Ana saiu do grupo.'
            );
        });

        it('admin remove membro; não pode remover a si mesmo nem quem não é do grupo', async () => {
            const grupo = grupoBase();
            grupoRepository.buscarMembro.mockImplementation(membroDe(grupo));
            grupoRepository.buscarPorId.mockImplementation(grupoVisivelPara(grupo));

            await expect(grupoService.removerMembroGrupo('admin', 'grupo-1', 'admin')).rejects.toMatchObject({
                statusCode: 400,
                message: 'Use a opção sair do grupo para remover a si mesmo',
            });
            await expect(grupoService.removerMembroGrupo('admin', 'grupo-1', 'zeca')).rejects.toMatchObject({
                statusCode: 404,
                message: 'Membro não encontrado neste grupo',
            });
            expect(grupoRepository.removerMembro).not.toHaveBeenCalled();

            await grupoService.removerMembroGrupo('admin', 'grupo-1', 'ana');

            expect(grupoRepository.removerMembro).toHaveBeenCalledWith('grupo-1', 'ana');
            expect(removeUserFromGroup).toHaveBeenCalledWith('ana', 'grupo-1');
        });

        it('membro comum não remove ninguém (403)', async () => {
            const grupo = grupoBase();
            grupoRepository.buscarMembro.mockImplementation(membroDe(grupo));

            await expect(grupoService.removerMembroGrupo('ana', 'grupo-1', 'admin')).rejects.toMatchObject({
                statusCode: 403,
            });
            expect(grupoRepository.removerMembro).not.toHaveBeenCalled();
        });

        it('promove membro a admin e não deixa o grupo sem administrador', async () => {
            const grupo = grupoBase();
            grupoRepository.buscarMembro.mockImplementation(membroDe(grupo));
            grupoRepository.buscarPorId.mockImplementation(grupoVisivelPara(grupo));

            await expect(
                grupoService.alterarPapelMembro('admin', 'grupo-1', 'admin', 'MEMBRO')
            ).rejects.toMatchObject({ statusCode: 400, message: 'O grupo precisa de pelo menos um administrador' });
            await expect(
                grupoService.alterarPapelMembro('admin', 'grupo-1', 'ana', 'DONO')
            ).rejects.toMatchObject({ statusCode: 400, message: 'Papel inválido' });
            expect(grupoRepository.atualizarMembro).not.toHaveBeenCalled();

            await grupoService.alterarPapelMembro('admin', 'grupo-1', 'ana', 'ADMIN');

            expect(grupoRepository.atualizarMembro).toHaveBeenCalledWith('grupo-1', 'ana', { papel: 'ADMIN' });
            expect(grupoNotificationService.notificarGrupoAtividade).toHaveBeenCalledWith(
                grupo,
                'admin',
                'Ana agora é administrador do grupo.'
            );
        });
    });

    describe('metas do grupo e aportes (RN-119)', () => {
        beforeEach(() => {
            grupoRepository.buscarPorId.mockImplementation(grupoVisivelPara(grupoBase()));
        });

        it('cria metas e avisa o grupo', async () => {
            grupoRepository.contarMetasAtivas.mockResolvedValue(3);

            await grupoService.criarMetasGrupo('admin', 'grupo-1', [
                { nome: 'Hotel', valorAlvo: 3000, prazo: '2027-01-10' },
                { nome: 'Passeios', valorAlvo: '800', prazo: '2027-01-10', descricao: ' ' },
            ]);

            expect(grupoRepository.criarMetas).toHaveBeenCalledWith('grupo-1', [
                expect.objectContaining({ nome: 'Hotel', valorAlvo: 3000, prazo: expect.any(Date) }),
                expect.objectContaining({ nome: 'Passeios', valorAlvo: 800 }),
            ]);
            expect(grupoNotificationService.notificarGrupoAtividade).toHaveBeenCalledWith(
                expect.anything(),
                'admin',
                'Matheus criou 2 metas no grupo.'
            );
        });

        it.each([
            [5, [{ nome: 'Extra', valorAlvo: 10, prazo: '2027-01-10' }], 'O grupo já possui o máximo de 5 metas ativas'],
            [4, [{ nome: 'A', valorAlvo: 10, prazo: '2027-01-10' }, { nome: 'B', valorAlvo: 10, prazo: '2027-01-10' }], 'Só é possível ter 5 metas ativas (restam 1)'],
            [0, [], 'Informe ao menos uma meta'],
            [0, [{ nome: 'A', valorAlvo: 0, prazo: '2027-01-10' }], 'Valor alvo da meta 1 deve ser maior que zero'],
            [0, [{ nome: 'A', valorAlvo: 10 }], 'Prazo da meta 1 é obrigatório'],
        ])('com %i metas ativas recusa o lote %#', async (ativas, metas, mensagem) => {
            grupoRepository.contarMetasAtivas.mockResolvedValue(ativas);

            await expect(grupoService.criarMetasGrupo('admin', 'grupo-1', metas)).rejects.toMatchObject({
                statusCode: 400,
                message: mensagem,
            });
            expect(grupoRepository.criarMetas).not.toHaveBeenCalled();
        });

        it('aporte que conclui a meta notifica o grupo', async () => {
            grupoRepository.buscarMetaDoGrupo.mockResolvedValue({ id: 'meta-1' });
            grupoRepository.criarAporte.mockResolvedValue({ concluida: true, metaNome: 'Hotel', metaId: 'meta-1' });

            await grupoService.registrarAporteGrupo('ana', 'grupo-1', 'meta-1', { valor: '150.5', data: '2026-12-01' });

            expect(grupoRepository.criarAporte).toHaveBeenCalledWith('meta-1', 'ana', {
                valor: 150.5,
                data: expect.any(Date),
            });
            expect(grupoNotificationService.notificarMetaGrupoAtingida).toHaveBeenCalledWith(
                expect.anything(),
                'Hotel',
                'meta-1'
            );
        });

        it('aporte parcial não notifica conclusão', async () => {
            grupoRepository.buscarMetaDoGrupo.mockResolvedValue({ id: 'meta-1' });
            grupoRepository.criarAporte.mockResolvedValue({ concluida: false });

            await grupoService.registrarAporteGrupo('ana', 'grupo-1', 'meta-1', { valor: 10, data: '2026-12-01' });

            expect(grupoNotificationService.notificarMetaGrupoAtingida).not.toHaveBeenCalled();
        });

        it.each([
            [null, { valor: 10, data: '2026-12-01' }, 404, 'Meta do grupo não encontrada'],
            [{ id: 'meta-1' }, { valor: 0, data: '2026-12-01' }, 400, 'Valor do aporte deve ser maior que zero'],
            [{ id: 'meta-1' }, { valor: 10 }, 400, 'Data do aporte é obrigatória'],
        ])('aporte inválido não grava (%#)', async (meta, dados, status, mensagem) => {
            grupoRepository.buscarMetaDoGrupo.mockResolvedValue(meta);

            await expect(
                grupoService.registrarAporteGrupo('ana', 'grupo-1', 'meta-1', dados)
            ).rejects.toMatchObject({ statusCode: status, message: mensagem });
            expect(grupoRepository.criarAporte).not.toHaveBeenCalled();
        });

        it('quem não é membro não registra aporte (404)', async () => {
            await expect(
                grupoService.registrarAporteGrupo('intruso', 'grupo-1', 'meta-1', { valor: 10, data: '2026-12-01' })
            ).rejects.toMatchObject({ statusCode: 404, message: 'Grupo não encontrado' });
            expect(grupoRepository.buscarMetaDoGrupo).not.toHaveBeenCalled();
        });
    });

    describe('chat do grupo', () => {
        const mensagemSalva = {
            id: 'msg-1',
            conteudo: 'Bora!',
            criadoEm: new Date('2026-12-01T12:00:00.000Z'),
            usuario: { id: 'ana', nome: 'Ana', urlAvatar: null },
        };

        beforeEach(() => {
            grupoRepository.buscarPorId.mockImplementation(grupoVisivelPara(grupoBase()));
        });

        it('envia a mensagem aparada e transmite para a sala do grupo', async () => {
            grupoRepository.criarMensagemChat.mockResolvedValue(mensagemSalva);

            await grupoService.enviarMensagemGrupo('ana', 'grupo-1', { conteudo: '  Bora!  ' });

            expect(grupoRepository.criarMensagemChat).toHaveBeenCalledWith('grupo-1', 'ana', 'Bora!');
            expect(emitToGroup).toHaveBeenCalledWith('grupo-1', 'chat:message', {
                grupoId: 'grupo-1',
                mensagem: {
                    id: 'msg-1',
                    usuarioId: 'ana',
                    nome: 'Ana',
                    urlAvatar: null,
                    conteudo: 'Bora!',
                    criadoEm: '2026-12-01T12:00:00.000Z',
                },
            });
        });

        it.each([
            ['   ', 'Mensagem não pode estar vazia'],
            ['x'.repeat(2001), 'Mensagem deve ter no máximo 2000 caracteres'],
        ])('recusa mensagem inválida (%#)', async (conteudo, mensagem) => {
            await expect(grupoService.enviarMensagemGrupo('ana', 'grupo-1', { conteudo })).rejects.toMatchObject({
                statusCode: 400,
                message: mensagem,
            });
            expect(grupoRepository.criarMensagemChat).not.toHaveBeenCalled();
            expect(emitToGroup).not.toHaveBeenCalled();
        });

        it('lista mensagens paginadas só para membros', async () => {
            grupoRepository.listarMensagens.mockResolvedValue({ items: [mensagemSalva], total: 1, paginas: 1, pagina: 1 });

            const resultado = await grupoService.listarMensagensGrupo('ana', 'grupo-1', { pagina: 1 });

            expect(resultado).toEqual({
                mensagens: [expect.objectContaining({ id: 'msg-1', nome: 'Ana' })],
                total: 1,
                paginas: 1,
                pagina: 1,
            });

            await expect(grupoService.listarMensagensGrupo('intruso', 'grupo-1')).rejects.toMatchObject({
                statusCode: 404,
            });
            expect(grupoRepository.listarMensagens).toHaveBeenCalledTimes(1);
        });
    });
});
