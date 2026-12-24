jest.mock('../../../src/repositories/metaRepository');
jest.mock('../../../src/repositories/transactionRepository');
jest.mock('../../../src/services/notificationService', () => ({
    criarNotificacao: jest.fn(),
}));
jest.mock('../../../src/services/gamificationService', () => ({
    processarAposCriarMeta: jest.fn(),
}));
jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));

const metaRepository = require('../../../src/repositories/metaRepository');
const transactionRepository = require('../../../src/repositories/transactionRepository');
const metaService = require('../../../src/services/metaService');
const gamificacaoEventos = require('../../../src/services/gamification/eventosService');

const TX = { cliente: 'transacao' };

const metaBase = (overrides = {}) => ({
    id: 'meta-1',
    usuarioId: 'usr-1',
    nome: 'Viagem',
    valorAlvo: 2000,
    valorAtual: 0,
    prazo: new Date('2026-12-15T12:00:00.000Z'),
    tipo: 'LONGO_PRAZO',
    status: 'ATIVA',
    prioridade: null,
    descricao: null,
    concluidaEm: null,
    criadoEm: new Date('2026-01-10T12:00:00.000Z'),
    atualizadoEm: new Date('2026-01-10T12:00:00.000Z'),
    aportes: [],
    ...overrides,
});

describe('metaService', () => {
    beforeAll(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-06-10T12:00:00.000Z'));
    });

    afterAll(() => {
        jest.useRealTimers();
    });

    beforeEach(() => {
        jest.clearAllMocks();
        metaRepository.emTransacao.mockImplementation(async (fn) => fn(TX));
    });

    it('rejeita meta com prazo no passado', async () => {
        await expect(
            metaService.criarMeta('usr-1', {
                nome: 'Reserva',
                valorAlvo: 500,
                prazo: '2026-01-01',
            })
        ).rejects.toMatchObject({
            statusCode: 400,
            message: 'Prazo da meta deve ser uma data futura',
        });
    });

    it('cria meta com tipo inferido', async () => {
        metaRepository.criar.mockResolvedValue(
            metaBase({ nome: 'Curso', valorAlvo: 300, prazo: new Date('2026-09-10T12:00:00.000Z'), tipo: 'CURTO_PRAZO' })
        );

        const result = await metaService.criarMeta('usr-1', {
            nome: 'Curso',
            valorAlvo: 300,
            prazo: '2026-09-10',
        });

        expect(metaRepository.criar).toHaveBeenCalled();
        expect(result.nome).toBe('Curso');
        expect(result.valorAlvo).toBe('300.00');
    });

    it('registra aporte parcial sem concluir meta', async () => {
        metaRepository.buscarPorId.mockResolvedValue(metaBase({ valorAlvo: 200, valorAtual: 0 }));
        metaRepository.registrarAporteComSoma.mockResolvedValue({
            aporte: {
                id: 'ap-1',
                valor: 50,
                data: new Date('2026-06-10T12:00:00.000Z'),
                criadoEm: new Date('2026-06-10T12:00:00.000Z'),
            },
            meta: metaBase({ valorAlvo: 200, valorAtual: 50 }),
        });

        const result = await metaService.registrarAporte('usr-1', 'meta-1', {
            valor: 50,
            data: '2026-06-10',
        });

        expect(metaRepository.registrarAporteComSoma).toHaveBeenCalledWith(
            'meta-1',
            'usr-1',
            expect.objectContaining({ valor: 50, data: expect.any(Date) }),
            expect.objectContaining({ onExcedeAlvo: expect.any(Function) })
        );
        expect(metaRepository.criarAporte).not.toHaveBeenCalled();
        expect(metaRepository.atualizar).not.toHaveBeenCalled();
        expect(result.meta.status).toBe('ATIVA');
        expect(result.meta.valorAtual).toBe('50.00');
        expect(result.meta.valorRestante).toBe('150.00');
    });

    it('conclui meta quando aporte atinge valor alvo', async () => {
        metaRepository.buscarPorId.mockResolvedValue(metaBase({ valorAlvo: 100, valorAtual: 80 }));
        metaRepository.registrarAporteComSoma.mockResolvedValue({
            aporte: {
                id: 'ap-2',
                valor: 20,
                data: new Date('2026-06-10T12:00:00.000Z'),
                criadoEm: new Date('2026-06-10T12:00:00.000Z'),
            },
            meta: metaBase({
                valorAlvo: 100,
                valorAtual: 100,
                status: 'CONCLUIDA',
                concluidaEm: new Date('2026-06-10T12:00:00.000Z'),
            }),
        });

        const result = await metaService.registrarAporte('usr-1', 'meta-1', {
            valor: 20,
            data: '2026-06-10',
        });

        expect(result.meta.status).toBe('CONCLUIDA');
        expect(result.meta.valorRestante).toBe('0.00');
        expect(require('../../../src/services/notificationService').criarNotificacao).toHaveBeenCalledWith(
            'usr-1',
            expect.objectContaining({ tipo: 'META_ATINGIDA' })
        );
        expect(gamificacaoEventos.aposMetaConcluida).toHaveBeenCalledWith(
            'usr-1',
            expect.objectContaining({ id: 'meta-1', status: 'CONCLUIDA' })
        );
    });

    it('aporte que não conclui a meta não dá XP de meta', async () => {
        metaRepository.buscarPorId.mockResolvedValue(metaBase({ valorAlvo: 100, valorAtual: 10 }));
        metaRepository.registrarAporteComSoma.mockResolvedValue({
            aporte: {
                id: 'ap-3',
                valor: 20,
                data: new Date('2026-06-10T12:00:00.000Z'),
                criadoEm: new Date('2026-06-10T12:00:00.000Z'),
            },
            meta: metaBase({ valorAlvo: 100, valorAtual: 30 }),
        });

        await metaService.registrarAporte('usr-1', 'meta-1', { valor: 20, data: '2026-06-10' });

        expect(gamificacaoEventos.aposMetaConcluida).not.toHaveBeenCalled();
    });

    it('propaga 400 quando a soma dos aportes passaria do alvo (aporte concorrente, RN-062)', async () => {
        metaRepository.buscarPorId.mockResolvedValue(metaBase({ valorAlvo: 100, valorAtual: 50 }));
        metaRepository.registrarAporteComSoma.mockImplementation(async (_m, _u, _d, { onExcedeAlvo }) => {
            throw onExcedeAlvo();
        });

        await expect(
            metaService.registrarAporte('usr-1', 'meta-1', { valor: 50, data: '2026-06-10' })
        ).rejects.toMatchObject({
            statusCode: 400,
            message: 'Valor do aporte não pode ultrapassar o que falta para atingir a meta',
        });
        expect(require('../../../src/services/notificationService').criarNotificacao).not.toHaveBeenCalled();
    });

    it('sugere valor de reserva de emergência com base no gasto médio mensal', async () => {
        transactionRepository.calcularAgregados.mockResolvedValue([
            { tipo: 'DESPESA', _sum: { valor: 3000 }, _count: { id: 10 } },
        ]);

        const result = await metaService.sugerirReservaEmergencia('usr-1', {});

        expect(transactionRepository.calcularAgregados).toHaveBeenCalledWith('usr-1', {
            // PULSO-TASK-193: limites no fuso do app (01/03 00:00 a 31/05 23:59:59.999 em SP)
            dataInicio: new Date('2026-03-01T03:00:00.000Z'),
            dataFim: new Date('2026-06-01T02:59:59.999Z'),
            tipo: 'DESPESA',
        });
        expect(result.mediaGastoMensal).toBe('1000.00');
        expect(result.meses).toBe(6);
        expect(result.valorSugerido).toBe('6000.00');
        expect(result.mesesHistoricoAnalisado).toBe(3);
    });

    describe('fuso do app na sugestão de reserva (BUG-21)', () => {
        const tzOriginal = process.env.TZ;

        afterEach(() => {
            process.env.TZ = tzOriginal;
        });

        it('na virada do mês usa o mês do fuso do app, mesmo com servidor em UTC', async () => {
            process.env.TZ = 'UTC';
            // 31/07 22:00 em SP = 01/08 01:00 UTC: o mês corrente ainda é julho.
            jest.setSystemTime(new Date('2026-08-01T01:00:00.000Z'));
            transactionRepository.calcularAgregados.mockResolvedValue([]);

            await metaService.sugerirReservaEmergencia('usr-1', {});

            expect(transactionRepository.calcularAgregados).toHaveBeenCalledWith('usr-1', {
                dataInicio: new Date('2026-04-01T03:00:00.000Z'),
                dataFim: new Date('2026-07-01T02:59:59.999Z'),
                tipo: 'DESPESA',
            });
        });

        it('na virada do ano considera os meses do ano anterior', async () => {
            process.env.TZ = 'UTC';
            jest.setSystemTime(new Date('2027-01-15T12:00:00.000Z'));
            transactionRepository.calcularAgregados.mockResolvedValue([]);

            await metaService.sugerirReservaEmergencia('usr-1', {});

            expect(transactionRepository.calcularAgregados).toHaveBeenCalledWith('usr-1', {
                dataInicio: new Date('2026-10-01T03:00:00.000Z'),
                dataFim: new Date('2027-01-01T02:59:59.999Z'),
                tipo: 'DESPESA',
            });
        });
    });

    it('sugere reserva de emergência com quantidade de meses customizada', async () => {
        transactionRepository.calcularAgregados.mockResolvedValue([
            { tipo: 'DESPESA', _sum: { valor: 1500 }, _count: { id: 4 } },
        ]);

        const result = await metaService.sugerirReservaEmergencia('usr-1', { meses: 3 });

        expect(result.mediaGastoMensal).toBe('500.00');
        expect(result.meses).toBe(3);
        expect(result.valorSugerido).toBe('1500.00');
    });

    it('bloqueia aporte acima do saldo restante', async () => {
        metaRepository.buscarPorId.mockResolvedValue(metaBase({ valorAlvo: 200, valorAtual: 150 }));

        await expect(
            metaService.registrarAporte('usr-1', 'meta-1', {
                valor: 100,
                data: '2026-06-10',
            })
        ).rejects.toMatchObject({
            statusCode: 400,
        });
    });

    it('exclui aporte de meta concluída e reabre a meta', async () => {
        metaRepository.buscarPorId.mockResolvedValue(
            metaBase({
                valorAlvo: 100,
                valorAtual: 100,
                status: 'CONCLUIDA',
                concluidaEm: new Date('2026-06-10T12:00:00.000Z'),
                aportes: [
                    {
                        id: 'ap-1',
                        valor: 80,
                        data: new Date('2026-05-10T12:00:00.000Z'),
                        criadoEm: new Date('2026-05-10T12:00:00.000Z'),
                    },
                    {
                        id: 'ap-2',
                        valor: 20,
                        data: new Date('2026-06-10T12:00:00.000Z'),
                        criadoEm: new Date('2026-06-10T12:00:00.000Z'),
                    },
                ],
            })
        );
        metaRepository.buscarAporte.mockResolvedValue({
            id: 'ap-2',
            valor: 20,
            data: new Date('2026-06-10T12:00:00.000Z'),
        });
        metaRepository.excluirAporte.mockResolvedValue(undefined);
        metaRepository.atualizar.mockResolvedValue(
            metaBase({
                valorAlvo: 100,
                valorAtual: 80,
                status: 'ATIVA',
                concluidaEm: null,
                aportes: [
                    {
                        id: 'ap-1',
                        valor: 80,
                        data: new Date('2026-05-10T12:00:00.000Z'),
                        criadoEm: new Date('2026-05-10T12:00:00.000Z'),
                    },
                ],
            })
        );

        const result = await metaService.excluirAporte('usr-1', 'meta-1', 'ap-2');

        expect(metaRepository.emTransacao).toHaveBeenCalledTimes(1);
        expect(metaRepository.excluirAporte).toHaveBeenCalledWith('ap-2', TX);
        expect(metaRepository.atualizar).toHaveBeenCalledWith(
            'meta-1',
            'usr-1',
            {
                valorAtual: 80,
                status: 'ATIVA',
                concluidaEm: null,
            },
            TX
        );
        expect(result.status).toBe('ATIVA');
        expect(result.valorAtual).toBe('80.00');
        expect(result.valorRestante).toBe('20.00');
    });

    it('exclui aporte de meta ativa sem alterar status', async () => {
        metaRepository.buscarPorId.mockResolvedValue(
            metaBase({
                valorAlvo: 200,
                valorAtual: 50,
                status: 'ATIVA',
                aportes: [
                    {
                        id: 'ap-1',
                        valor: 50,
                        data: new Date('2026-06-01T12:00:00.000Z'),
                        criadoEm: new Date('2026-06-01T12:00:00.000Z'),
                    },
                ],
            })
        );
        metaRepository.buscarAporte.mockResolvedValue({
            id: 'ap-1',
            valor: 50,
            data: new Date('2026-06-01T12:00:00.000Z'),
        });
        metaRepository.excluirAporte.mockResolvedValue(undefined);
        metaRepository.atualizar.mockResolvedValue(
            metaBase({ valorAlvo: 200, valorAtual: 0, status: 'ATIVA', aportes: [] })
        );

        const result = await metaService.excluirAporte('usr-1', 'meta-1', 'ap-1');

        expect(metaRepository.atualizar).toHaveBeenCalledWith(
            'meta-1',
            'usr-1',
            {
                valorAtual: 0,
                status: 'ATIVA',
                concluidaEm: null,
            },
            TX
        );
        expect(result.status).toBe('ATIVA');
    });

    describe('excluir aporte em transação (PULSO-TASK-236)', () => {
        beforeEach(() => {
            metaRepository.buscarPorId.mockResolvedValue(
                metaBase({ valorAlvo: 200, valorAtual: 50, aportes: [{ id: 'ap-1', valor: 50 }] })
            );
            metaRepository.buscarAporte.mockResolvedValue({ id: 'ap-1', valor: 50 });
        });

        it('falha ao atualizar a meta propaga o erro da transação (exclusão desfeita junto)', async () => {
            metaRepository.excluirAporte.mockResolvedValue(undefined);
            metaRepository.atualizar.mockRejectedValue(new Error('falha no update'));

            await expect(metaService.excluirAporte('usr-1', 'meta-1', 'ap-1')).rejects.toThrow(
                'falha no update'
            );

            expect(metaRepository.emTransacao).toHaveBeenCalledTimes(1);
            expect(metaRepository.excluirAporte).toHaveBeenCalledWith('ap-1', TX);
            expect(metaRepository.atualizar).toHaveBeenCalledWith('meta-1', 'usr-1', expect.any(Object), TX);
        });

        it('falha ao excluir o aporte não atualiza o valor da meta', async () => {
            metaRepository.excluirAporte.mockRejectedValue(new Error('falha no delete'));

            await expect(metaService.excluirAporte('usr-1', 'meta-1', 'ap-1')).rejects.toThrow(
                'falha no delete'
            );

            expect(metaRepository.atualizar).not.toHaveBeenCalled();
        });
    });

    describe('editar meta concluída (BUG-14)', () => {
        const concluida = () =>
            metaBase({
                valorAlvo: 100,
                valorAtual: 100,
                status: 'CONCLUIDA',
                concluidaEm: new Date('2026-06-01T12:00:00.000Z'),
            });

        it('recusa alterar nome, prazo e valorAlvo junto com status CONCLUIDA', async () => {
            metaRepository.buscarPorId.mockResolvedValue(concluida());

            await expect(
                metaService.editarMeta('usr-1', 'meta-1', {
                    status: 'CONCLUIDA',
                    nome: 'Outro nome',
                    prazo: '2027-01-10',
                    valorAlvo: 500,
                })
            ).rejects.toMatchObject({ statusCode: 400, message: 'Meta concluída não pode ser alterada' });

            expect(metaRepository.atualizar).not.toHaveBeenCalled();
        });

        it('recusa editar campos sem status', async () => {
            metaRepository.buscarPorId.mockResolvedValue(concluida());

            await expect(
                metaService.editarMeta('usr-1', 'meta-1', { descricao: 'nova' })
            ).rejects.toMatchObject({ statusCode: 400 });
            expect(metaRepository.atualizar).not.toHaveBeenCalled();
        });

        it('reenviar só status CONCLUIDA não altera nada (nem concluidaEm)', async () => {
            metaRepository.buscarPorId.mockResolvedValue(concluida());

            const result = await metaService.editarMeta('usr-1', 'meta-1', { status: 'CONCLUIDA' });

            expect(metaRepository.atualizar).not.toHaveBeenCalled();
            expect(result.status).toBe('CONCLUIDA');
        });
    });

    it('rejeita excluir aporte inexistente', async () => {
        metaRepository.buscarPorId.mockResolvedValue(metaBase());
        metaRepository.buscarAporte.mockResolvedValue(null);

        await expect(metaService.excluirAporte('usr-1', 'meta-1', 'ap-404')).rejects.toMatchObject({
            statusCode: 404,
            message: 'Aporte não encontrado',
        });
    });

    describe('transições de status na edição (PULSO-TASK-227)', () => {
        beforeEach(() => {
            jest.setSystemTime(new Date('2026-06-10T12:00:00.000Z'));
        });

        const atualizarEcoando = () =>
            metaRepository.atualizar.mockImplementation(async (_id, _u, payload) =>
                metaBase({ ...payload })
            );

        it('pausa meta ativa', async () => {
            metaRepository.buscarPorId.mockResolvedValue(metaBase({ status: 'ATIVA' }));
            atualizarEcoando();

            const result = await metaService.editarMeta('usr-1', 'meta-1', { status: 'PAUSADA' });

            expect(metaRepository.atualizar).toHaveBeenCalledWith('meta-1', 'usr-1', { status: 'PAUSADA' });
            expect(result.status).toBe('PAUSADA');
        });

        it('retoma meta pausada limpando concluidaEm', async () => {
            metaRepository.buscarPorId.mockResolvedValue(metaBase({ status: 'PAUSADA' }));
            atualizarEcoando();

            await metaService.editarMeta('usr-1', 'meta-1', { status: 'ATIVA' });

            expect(metaRepository.atualizar).toHaveBeenCalledWith('meta-1', 'usr-1', {
                status: 'ATIVA',
                concluidaEm: null,
            });
        });

        it.each([
            ['PAUSADA', 'PAUSADA', 'Somente metas ativas podem ser pausadas'],
            ['ATIVA', 'ATIVA', 'Somente metas pausadas podem ser retomadas'],
            ['ATIVA', 'CANCELADA', 'Use a exclusão para remover metas. Metas canceladas não podem ser reativadas'],
            ['ATIVA', 'CONCLUIDA', 'Meta só pode ser concluída quando o valor alvo for atingido'],
        ])('meta %s não aceita status %s', async (atual, novo, mensagem) => {
            metaRepository.buscarPorId.mockResolvedValue(
                metaBase({ status: atual, valorAlvo: 1000, valorAtual: 200 })
            );

            await expect(metaService.editarMeta('usr-1', 'meta-1', { status: novo })).rejects.toMatchObject({
                statusCode: 400,
                message: mensagem,
            });
            expect(metaRepository.atualizar).not.toHaveBeenCalled();
        });

        it('conclui manualmente quando o valor alvo já foi atingido', async () => {
            metaRepository.buscarPorId.mockResolvedValue(metaBase({ valorAlvo: 500, valorAtual: 500 }));
            atualizarEcoando();

            await metaService.editarMeta('usr-1', 'meta-1', { status: 'CONCLUIDA' });

            expect(metaRepository.atualizar).toHaveBeenCalledWith('meta-1', 'usr-1', {
                status: 'CONCLUIDA',
                concluidaEm: expect.any(Date),
            });
            expect(gamificacaoEventos.aposMetaConcluida).toHaveBeenCalledWith(
                'usr-1',
                expect.objectContaining({ id: 'meta-1', status: 'CONCLUIDA' })
            );
        });

        it('meta cancelada não pode ser editada', async () => {
            metaRepository.buscarPorId.mockResolvedValue(metaBase({ status: 'CANCELADA' }));

            await expect(metaService.editarMeta('usr-1', 'meta-1', { nome: 'Nova' })).rejects.toMatchObject({
                statusCode: 400,
                message: 'Meta cancelada não pode ser editada. Crie uma nova meta',
            });
        });

        it('recusa valor alvo menor que o já acumulado', async () => {
            metaRepository.buscarPorId.mockResolvedValue(metaBase({ valorAlvo: 1000, valorAtual: 500 }));

            await expect(metaService.editarMeta('usr-1', 'meta-1', { valorAlvo: 400 })).rejects.toMatchObject({
                statusCode: 400,
                message: 'Valor alvo não pode ser menor que o valor já acumulado',
            });
        });

        it('alterar o prazo sem tipo recalcula o tipo', async () => {
            metaRepository.buscarPorId.mockResolvedValue(metaBase({ tipo: 'LONGO_PRAZO' }));
            atualizarEcoando();

            await metaService.editarMeta('usr-1', 'meta-1', { prazo: '2026-09-10' });

            expect(metaRepository.atualizar).toHaveBeenCalledWith(
                'meta-1',
                'usr-1',
                expect.objectContaining({ tipo: 'CURTO_PRAZO', prazo: expect.any(Date) })
            );
        });
    });

    describe('isolamento por usuário (PULSO-TASK-227)', () => {
        it.each([
            ['editarMeta', () => metaService.editarMeta('usr-2', 'meta-1', { nome: 'X' })],
            ['excluirMeta', () => metaService.excluirMeta('usr-2', 'meta-1')],
            ['registrarAporte', () => metaService.registrarAporte('usr-2', 'meta-1', { valor: 10, data: '2026-06-10' })],
            ['excluirAporte', () => metaService.excluirAporte('usr-2', 'meta-1', 'ap-1')],
        ])('%s de meta de outro usuário responde 404 sem gravar', async (_nome, acao) => {
            metaRepository.buscarPorId.mockImplementation(async (id, usuarioId) =>
                usuarioId === 'usr-1' ? metaBase({ id }) : null
            );

            await expect(acao()).rejects.toMatchObject({ statusCode: 404, message: 'Meta não encontrada' });
            expect(metaRepository.buscarPorId.mock.calls[0].slice(0, 2)).toEqual(['meta-1', 'usr-2']);
            expect(metaRepository.atualizar).not.toHaveBeenCalled();
            expect(metaRepository.excluir).not.toHaveBeenCalled();
            expect(metaRepository.registrarAporteComSoma).not.toHaveBeenCalled();
            expect(metaRepository.excluirAporte).not.toHaveBeenCalled();
        });

        it('exclui a meta do próprio usuário', async () => {
            metaRepository.buscarPorId.mockResolvedValue(metaBase());

            await metaService.excluirMeta('usr-1', 'meta-1');

            expect(metaRepository.excluir).toHaveBeenCalledWith('meta-1', 'usr-1');
        });

        it('listarMetas consulta só o usuário informado e calcula as páginas', async () => {
            metaRepository.listarPorUsuario.mockResolvedValue({ metas: [metaBase()], total: 21 });

            const result = await metaService.listarMetas('usr-1', { pagina: '2', limite: '10' });

            expect(metaRepository.listarPorUsuario).toHaveBeenCalledWith(
                'usr-1',
                { pagina: '2', limite: '10' },
                { pagina: 2, limite: 10 }
            );
            expect(result).toMatchObject({ total: 21, paginas: 3, pagina: 2 });
            expect(result.metas[0].id).toBe('meta-1');
        });
    });
});
