jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/repositories/viagemRepository');
jest.mock('../../../src/repositories/metaRepository');
jest.mock('../../../src/providers/awesomeApiProvider', () => ({
    getRatesForCodes: jest.fn(),
    getRateForCode: jest.fn(),
}));
jest.mock('../../../src/services/tripDestinationImageService', () => ({
    attachCoverImage: jest.fn(async (meta) => meta),
}));

const viagemRepository = require('../../../src/repositories/viagemRepository');
const awesomeApiProvider = require('../../../src/providers/awesomeApiProvider');
const viagemService = require('../../../src/services/viagemService');

const viagemBase = (overrides = {}) => ({
    id: 'via-1',
    usuarioId: 'usr-1',
    destino: 'Nova York',
    destinoMeta: null,
    moeda: 'USD',
    dataPrevista: new Date('2027-07-01T12:00:00.000Z'),
    metaId: null,
    meta: null,
    despesas: [],
    observacoes: [],
    criadoEm: new Date('2026-01-01T12:00:00.000Z'),
    atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
    ...overrides,
});

describe('viagemService — pretensões na moeda local (PULSO-TASK-215)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        awesomeApiProvider.getRatesForCodes.mockResolvedValue({ USD: { code: 'USD', bid: 5 } });
    });

    it('nova pretensão é gravada com moedaValor = moeda da viagem', async () => {
        viagemRepository.buscarPorId.mockResolvedValue(viagemBase());
        viagemRepository.criarDespesa.mockResolvedValue({});

        await viagemService.criarDespesa('usr-1', 'via-1', {
            categoria: 'PASSEIOS',
            valorEstimado: 100,
        });

        expect(viagemRepository.criarDespesa).toHaveBeenCalledWith(
            expect.objectContaining({ viagemId: 'via-1', valorEstimado: 100, moedaValor: 'USD' })
        );
    });

    it('editar o valor de pretensão legada (BRL) passa a gravar na moeda local', async () => {
        viagemRepository.buscarPorId.mockResolvedValue(viagemBase());
        viagemRepository.buscarDespesa.mockResolvedValue({
            id: 'd1',
            valorEstimado: '500.00',
            moedaValor: 'BRL',
        });
        viagemRepository.atualizarDespesa.mockResolvedValue({});

        await viagemService.editarDespesa('usr-1', 'via-1', 'd1', { valorEstimado: 120 });

        expect(viagemRepository.atualizarDespesa).toHaveBeenCalledWith('d1', {
            valorEstimado: 120,
            moedaValor: 'USD',
        });
    });

    it('editar sem mudar o valor mantém a moeda do registro', async () => {
        viagemRepository.buscarPorId.mockResolvedValue(viagemBase());
        viagemRepository.buscarDespesa.mockResolvedValue({
            id: 'd1',
            valorEstimado: '500.00',
            moedaValor: 'BRL',
        });
        viagemRepository.atualizarDespesa.mockResolvedValue({});

        await viagemService.editarDespesa('usr-1', 'via-1', 'd1', {
            descricao: 'Hotel',
            valorEstimado: 500,
        });

        expect(viagemRepository.atualizarDespesa).toHaveBeenCalledWith('d1', {
            descricao: 'Hotel',
            valorEstimado: 500,
        });
    });

    it('obterViagem soma itens legados e novos convertidos para BRL e moeda local', async () => {
        viagemRepository.buscarPorId.mockResolvedValue(
            viagemBase({
                despesas: [
                    { id: 'd1', categoria: 'HOSPEDAGEM', valorEstimado: '500.00', moedaValor: 'BRL' },
                    { id: 'd2', categoria: 'PASSEIOS', valorEstimado: '100.00', moedaValor: 'USD' },
                ],
            })
        );

        const result = await viagemService.obterViagem('usr-1', 'via-1');

        expect(awesomeApiProvider.getRatesForCodes).toHaveBeenCalledWith(['USD']);
        expect(result.totalBrl).toBe('1000.00');
        expect(result.totalMoeda).toBe('200.00');
        expect(result.cotacaoIndisponivel).toBe(false);
    });

    it('falha na cotação não derruba o detalhe e indica cotação indisponível', async () => {
        awesomeApiProvider.getRatesForCodes.mockRejectedValue(new Error('timeout'));
        viagemRepository.buscarPorId.mockResolvedValue(
            viagemBase({
                despesas: [{ id: 'd2', categoria: 'PASSEIOS', valorEstimado: '100.00', moedaValor: 'USD' }],
            })
        );

        const result = await viagemService.obterViagem('usr-1', 'via-1');

        expect(result.cotacaoIndisponivel).toBe(true);
        expect(result.totalMoeda).toBe('100.00');
        expect(result.despesas[0].valorBrl).toBeNull();
    });

    it('listagem com pretensões só em BRL não consulta cotação', async () => {
        viagemRepository.listarPorUsuario.mockResolvedValue([
            viagemBase({
                despesas: [{ id: 'd1', categoria: 'HOSPEDAGEM', valorEstimado: '500.00', moedaValor: 'BRL' }],
            }),
        ]);

        const result = await viagemService.listarViagens('usr-1');

        expect(awesomeApiProvider.getRatesForCodes).not.toHaveBeenCalled();
        expect(result[0].totalBrl).toBe('500.00');
        expect(result[0].cotacaoIndisponivel).toBe(false);
    });
});
