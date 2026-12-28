jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/repositories/debtRepository');

const debtRepository = require('../../../src/repositories/debtRepository');
const debtService = require('../../../src/services/debtService');

const dividaBase = (overrides = {}) => ({
    id: 'div-1',
    usuarioId: 'usr-1',
    direcao: 'ME_DEVEM',
    nomePessoa: 'Carlos',
    valor: 100,
    dataEmprestimo: new Date('2026-01-09T12:00:00.000Z'),
    prazoDevolucao: new Date('2026-01-15T12:00:00.000Z'),
    observacao: 'Pagamento combinado',
    quitada: false,
    dataQuitacao: null,
    criadoEm: new Date('2026-01-09T13:00:00.000Z'),
    atualizadoEm: new Date('2026-01-09T13:00:00.000Z'),
    pagamentos: [],
    ...overrides,
});

describe('debtService', () => {
    beforeAll(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-01-10T12:00:00.000Z'));
    });

    afterAll(() => {
        jest.useRealTimers();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('rejeita dívida com data de empréstimo futura', async () => {
        await expect(
            debtService.criarDivida('usr-1', {
                direcao: 'ME_DEVEM',
                nomePessoa: 'João',
                valor: 120.5,
                dataEmprestimo: '2099-12-31',
                prazoDevolucao: null,
                observacao: null,
            })
        ).rejects.toMatchObject({
            statusCode: 400,
            message: 'Data do empréstimo não pode ser futura',
        });

        expect(debtRepository.criar).not.toHaveBeenCalled();
    });

    it('rejeita prazo de devolução no mesmo dia do empréstimo', async () => {
        await expect(
            debtService.criarDivida('usr-1', {
                direcao: 'EU_DEVO',
                nomePessoa: 'Maria',
                valor: 89.9,
                dataEmprestimo: '2026-01-09',
                prazoDevolucao: '2026-01-09',
                observacao: '',
            })
        ).rejects.toMatchObject({
            statusCode: 400,
            message: 'Prazo de devolução deve ser posterior à data do empréstimo',
        });
    });

    it('cria dívida com payload validado e retorna objeto mapeado', async () => {
        debtRepository.criar.mockResolvedValue(dividaBase());

        const result = await debtService.criarDivida('usr-1', {
            direcao: 'ME_DEVEM',
            nomePessoa: '  Carlos  ',
            valor: 100,
            dataEmprestimo: '2026-01-09',
            prazoDevolucao: '2026-01-15',
            observacao: '  Pagamento combinado  ',
        });

        const payload = debtRepository.criar.mock.calls[0][0];
        expect(payload).toMatchObject({
            usuarioId: 'usr-1',
            direcao: 'ME_DEVEM',
            nomePessoa: 'Carlos',
            valor: 100,
            observacao: 'Pagamento combinado',
        });
        expect(result).toMatchObject({
            id: 'div-1',
            nomePessoa: 'Carlos',
            valor: '100.00',
            valorPago: '0.00',
            valorRestante: '100.00',
            pagamentos: [],
        });
    });

    it('retorna erro ao editar dívida inexistente', async () => {
        debtRepository.buscarPorId.mockResolvedValue(null);

        await expect(
            debtService.editarDivida('usr-1', 'div-404', {
                nomePessoa: 'Novo Nome',
            })
        ).rejects.toMatchObject({
            statusCode: 404,
            message: 'Dívida não encontrada',
        });
    });

    it('calcula resumo com saldo restante e contadores', async () => {
        debtRepository.listarAtivasComPagamentos.mockResolvedValue([
            dividaBase({ direcao: 'ME_DEVEM', valor: 100, pagamentos: [] }),
            dividaBase({
                id: 'div-2',
                direcao: 'EU_DEVO',
                valor: 50,
                pagamentos: [
                    {
                        id: 'p1',
                        valor: 20,
                        dataPagamento: new Date('2026-01-09T12:00:00.000Z'),
                        observacao: null,
                        criadoEm: new Date('2026-01-09T12:00:00.000Z'),
                    },
                ],
            }),
        ]);
        debtRepository.contarPorAba.mockResolvedValue({ meDevem: 1, euDevo: 1, quitadas: 3 });

        const result = await debtService.calcularResumo('usr-1');

        expect(result).toEqual({
            meDevem: { total: '100.00', quantidade: 1 },
            euDevo: { total: '30.00', quantidade: 1 },
            saldoLiquido: '70.00',
            contadores: { meDevem: 1, euDevo: 1, quitadas: 3 },
        });
    });

    it('saldo líquido fica negativo quando devo mais do que me devem (RN-080, PULSO-TASK-212)', async () => {
        debtRepository.listarAtivasComPagamentos.mockResolvedValue([
            dividaBase({ direcao: 'ME_DEVEM', valor: 10.1 }),
            dividaBase({ id: 'div-2', direcao: 'EU_DEVO', valor: 25.3 }),
        ]);
        debtRepository.contarPorAba.mockResolvedValue({ meDevem: 1, euDevo: 1, quitadas: 0 });

        const result = await debtService.calcularResumo('usr-1');

        expect(result.saldoLiquido).toBe('-15.20');
    });

    it('saldo líquido é zero sem dívidas em aberto (PULSO-TASK-212)', async () => {
        debtRepository.listarAtivasComPagamentos.mockResolvedValue([]);
        debtRepository.contarPorAba.mockResolvedValue({ meDevem: 0, euDevo: 0, quitadas: 0 });

        const result = await debtService.calcularResumo('usr-1');

        expect(result.saldoLiquido).toBe('0.00');
    });

    it('lista dívidas com paginação e mapeamento', async () => {
        debtRepository.listarPorUsuario.mockResolvedValue({
            dividas: [dividaBase({ id: 'd-1', nomePessoa: 'Lia', valor: 50, prazoDevolucao: null, observacao: null })],
            total: 1,
        });

        const result = await debtService.listarDividas('usr-1', { pagina: '2', limite: '1' });

        expect(debtRepository.listarPorUsuario).toHaveBeenCalledWith(
            'usr-1',
            { pagina: '2', limite: '1' },
            { pagina: 2, limite: 1 }
        );
        expect(result.total).toBe(1);
        expect(result.dividas[0].valor).toBe('50.00');
        expect(result.dividas[0].valorRestante).toBe('50.00');
    });

    describe('paginação coerente com o filtro (PULSO-TASK-210)', () => {
        const pagamento = (valor) => ({
            id: `pg-${valor}`,
            valor,
            dataPagamento: new Date('2026-01-09T12:00:00.000Z'),
            observacao: null,
            criadoEm: new Date('2026-01-09T12:00:00.000Z'),
        });

        it('quita no banco as dívidas já pagas ANTES de paginar', async () => {
            const paga = dividaBase({ id: 'd-paga', valor: 50, quitada: false, pagamentos: [pagamento(50)] });
            debtRepository.listarComPagamentos.mockResolvedValue([paga]);
            debtRepository.quitar.mockResolvedValue({ ...paga, quitada: true });
            debtRepository.listarPorUsuario.mockResolvedValue({ dividas: [dividaBase()], total: 1 });

            const result = await debtService.listarDividas('usr-1', {
                quitada: false,
                direcao: 'ME_DEVEM',
                pagina: 1,
                limite: 10,
            });

            expect(debtRepository.quitar).toHaveBeenCalledWith('d-paga', 'usr-1');
            expect(debtRepository.quitar.mock.invocationCallOrder[0]).toBeLessThan(
                debtRepository.listarPorUsuario.mock.invocationCallOrder[0]
            );
            expect(result.total).toBe(1);
            expect(result.dividas).toHaveLength(1);
        });

        it('não regrava dívidas cuja coluna já bate com o saldo', async () => {
            debtRepository.listarComPagamentos.mockResolvedValue([
                dividaBase({ id: 'd-parcial', valor: 100, pagamentos: [pagamento(30)] }),
            ]);
            debtRepository.listarPorUsuario.mockResolvedValue({ dividas: [], total: 0 });

            await debtService.listarDividas('usr-1', { pagina: 1, limite: 10 });

            expect(debtRepository.quitar).not.toHaveBeenCalled();
            expect(debtRepository.reabrir).not.toHaveBeenCalled();
        });

        it('direção TODOS (default) com quitada=false não esvazia a página', async () => {
            debtRepository.listarComPagamentos.mockResolvedValue([]);
            debtRepository.listarPorUsuario.mockResolvedValue({
                dividas: [
                    dividaBase({ id: 'd-1', direcao: 'ME_DEVEM' }),
                    dividaBase({ id: 'd-2', direcao: 'EU_DEVO' }),
                ],
                total: 2,
            });

            const result = await debtService.listarDividas('usr-1', {
                quitada: false,
                direcao: 'TODOS',
                pagina: 1,
                limite: 10,
            });

            expect(result.dividas.map((d) => d.id)).toEqual(['d-1', 'd-2']);
            expect(result.total).toBe(2);
        });
    });

    it('edita dívida com campos opcionais', async () => {
        debtRepository.buscarPorId.mockResolvedValue(dividaBase());
        debtRepository.atualizar.mockResolvedValue(
            dividaBase({
                direcao: 'EU_DEVO',
                nomePessoa: 'Novo Nome',
                valor: 99.9,
                prazoDevolucao: new Date('2026-01-13T12:00:00.000Z'),
                observacao: 'ok',
            })
        );

        const result = await debtService.editarDivida('usr-1', 'div-1', {
            nomePessoa: '  Novo Nome ',
            valor: 99.9,
            prazoDevolucao: '2026-01-13',
            observacao: ' ok ',
        });

        expect(debtRepository.atualizar).toHaveBeenCalledWith(
            'div-1',
            'usr-1',
            expect.objectContaining({
                nomePessoa: 'Novo Nome',
                valor: 99.9,
                observacao: 'ok',
                prazoDevolucao: expect.any(Date),
            })
        );
        expect(result.nomePessoa).toBe('Novo Nome');
    });

    describe('editar só a data do empréstimo (PULSO-TASK-211)', () => {
        const dividaComPrazo = () =>
            dividaBase({
                dataEmprestimo: new Date('2026-01-01T12:00:00.000Z'),
                prazoDevolucao: new Date('2026-01-05T12:00:00.000Z'),
            });

        it('rejeita nova data do empréstimo igual ou posterior ao prazo já salvo', async () => {
            debtRepository.buscarPorId.mockResolvedValue(dividaComPrazo());

            await expect(
                debtService.editarDivida('usr-1', 'div-1', { dataEmprestimo: '2026-01-08' })
            ).rejects.toMatchObject({
                statusCode: 400,
                message: 'Prazo de devolução deve ser posterior à data do empréstimo',
            });
            await expect(
                debtService.editarDivida('usr-1', 'div-1', { dataEmprestimo: '2026-01-05' })
            ).rejects.toMatchObject({ statusCode: 400 });
            expect(debtRepository.atualizar).not.toHaveBeenCalled();
        });

        it('aceita nova data do empréstimo anterior ao prazo salvo, sem alterar o prazo', async () => {
            debtRepository.buscarPorId.mockResolvedValue(dividaComPrazo());
            debtRepository.atualizar.mockResolvedValue(dividaComPrazo());

            await debtService.editarDivida('usr-1', 'div-1', { dataEmprestimo: '2026-01-03' });

            const payload = debtRepository.atualizar.mock.calls[0][2];
            expect(payload.dataEmprestimo).toEqual(expect.any(Date));
            expect(payload).not.toHaveProperty('prazoDevolucao');
        });

        it('aceita qualquer data do empréstimo quando não há prazo', async () => {
            debtRepository.buscarPorId.mockResolvedValue(dividaBase({ prazoDevolucao: null }));
            debtRepository.atualizar.mockResolvedValue(dividaBase({ prazoDevolucao: null }));

            await debtService.editarDivida('usr-1', 'div-1', { dataEmprestimo: '2026-01-10' });

            expect(debtRepository.atualizar).toHaveBeenCalled();
        });
    });

    it('bloqueia quitação de dívida já quitada', async () => {
        debtRepository.buscarPorId.mockResolvedValue(dividaBase({ quitada: true }));

        await expect(debtService.quitarDivida('usr-1', 'div-1')).rejects.toMatchObject({
            statusCode: 400,
            message: 'Dívida já está quitada',
        });
    });

    it('quita dívida registrando pagamento do saldo restante', async () => {
        debtRepository.buscarPorId.mockResolvedValue(dividaBase({ valor: 100 }));
        debtRepository.criarPagamentoComTrava.mockResolvedValue({
            id: 'p-quit',
            valor: 100,
            dataPagamento: new Date('2026-01-10T12:00:00.000Z'),
            observacao: 'Quitação do saldo restante',
            criadoEm: new Date('2026-01-10T12:00:00.000Z'),
        });
        debtRepository.quitar.mockResolvedValue(
            dividaBase({ quitada: true, dataQuitacao: new Date('2026-01-10T12:00:00.000Z') })
        );

        const result = await debtService.quitarDivida('usr-1', 'div-1');

        expect(debtRepository.criarPagamentoComTrava).toHaveBeenCalledWith(
            expect.objectContaining({
                dividaId: 'div-1',
                valor: 100,
                observacao: 'Quitação do saldo restante',
            }),
            expect.any(Function)
        );
        expect(debtRepository.quitar).toHaveBeenCalledWith('div-1', 'usr-1');
        expect(result.quitada).toBe(true);
        expect(result.valorPago).toBe('100.00');
    });

    it('registra pagamento parcial e retorna saldo atualizado sem quitar', async () => {
        debtRepository.buscarPorId.mockResolvedValue(dividaBase({ valor: 100 }));
        debtRepository.criarPagamentoComTrava.mockResolvedValue({
            id: 'p1',
            valor: 30,
            dataPagamento: new Date('2026-01-10T12:00:00.000Z'),
            observacao: null,
            criadoEm: new Date('2026-01-10T12:00:00.000Z'),
        });

        const result = await debtService.registrarPagamento('usr-1', 'div-1', {
            valor: 30,
            dataPagamento: '2026-01-10',
        });

        expect(debtRepository.quitar).not.toHaveBeenCalled();
        expect(result.divida.quitada).toBe(false);
        expect(result.divida.valorPago).toBe('30.00');
        expect(result.divida.valorRestante).toBe('70.00');
        expect(result.pagamento.valor).toBe('30.00');
    });

    it('bloqueia exclusão de dívida quitada', async () => {
        debtRepository.buscarPorId.mockResolvedValue({ id: 'div-2', quitada: true });

        await expect(debtService.excluirDivida('usr-1', 'div-2')).rejects.toMatchObject({
            statusCode: 400,
        });
        expect(debtRepository.excluir).not.toHaveBeenCalled();
    });

    it('exclui dívida em aberto', async () => {
        debtRepository.buscarPorId.mockResolvedValue({ id: 'div-3', quitada: false });
        debtRepository.excluir.mockResolvedValue(undefined);

        await debtService.excluirDivida('usr-1', 'div-3');

        expect(debtRepository.excluir).toHaveBeenCalledWith('div-3', 'usr-1');
    });

    it('reabre dívida quitada ao excluir o último pagamento (RF-NOVO-O1)', async () => {
        const pagamento = {
            id: 'p1',
            valor: 100,
            dataPagamento: new Date('2026-01-10T12:00:00.000Z'),
            observacao: null,
            criadoEm: new Date('2026-01-10T12:00:00.000Z'),
        };
        debtRepository.buscarPorId.mockResolvedValue(
            dividaBase({ quitada: true, pagamentos: [pagamento] })
        );
        debtRepository.buscarPagamento.mockResolvedValue(pagamento);
        debtRepository.reabrir.mockResolvedValue(dividaBase({ quitada: false, pagamentos: [] }));

        const result = await debtService.excluirPagamento('usr-1', 'div-1', 'p1');

        expect(debtRepository.reabrir).toHaveBeenCalledWith('div-1', 'usr-1');
        expect(result.quitada).toBe(false);
        expect(result.valorPago).toBe('0.00');
        expect(result.valorRestante).toBe('100.00');
    });
});
