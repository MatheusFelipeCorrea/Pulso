jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/repositories/grupoRepository');
jest.mock('../../../src/providers/awesomeApiProvider', () => ({
    getRatesForCodes: jest.fn(),
    getRateForCode: jest.fn(),
}));
jest.mock('../../../src/services/tripDestinationImageService', () => ({
    attachCoverImage: jest.fn(async (meta) => meta),
}));
jest.mock('../../../src/services/grupoNotificationService', () => ({
    notificarGrupoAtividade: jest.fn(),
    notificarExclusaoGrupo: jest.fn(),
    notificarMetaGrupoAtingida: jest.fn(),
    nomeUsuarioNoGrupo: jest.fn(() => 'Matheus'),
}));
jest.mock('../../../src/realtime/emitters', () => ({
    emitToGroup: jest.fn(),
    removeUserFromGroup: jest.fn(),
    clearGroupRoom: jest.fn(),
}));

const grupoRepository = require('../../../src/repositories/grupoRepository');
const awesomeApiProvider = require('../../../src/providers/awesomeApiProvider');
const grupoService = require('../../../src/services/grupoService');

const usuario = { id: 'usr-1', nome: 'Matheus', urlAvatar: null };

const viagemGrupo = (overrides = {}) => ({
    id: 'vg-1',
    destino: 'Nova York',
    destinoMeta: null,
    moeda: 'USD',
    dataPrevista: new Date('2027-07-01T12:00:00.000Z'),
    despesas: [],
    ...overrides,
});

const grupoBase = (viagem = viagemGrupo()) => ({
    id: 'grupo-1',
    nome: 'Viagem em grupo',
    descricao: null,
    codigoConvite: 'PULSO-X7K2M9QA',
    urlImagem: null,
    modoDivisao: 'PRETENSAO',
    criador: usuario,
    membros: [{ usuarioId: 'usr-1', papel: 'ADMIN', entrouEm: new Date(), usuario }],
    viagens: viagem ? [viagem] : [],
    metas: [],
    mensagens: [],
    criadoEm: new Date('2026-01-01T12:00:00.000Z'),
    atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
});

const despesa = (overrides = {}) => ({
    id: 'd1',
    categoria: 'HOSPEDAGEM',
    descricao: null,
    valorEstimado: '500.00',
    moedaValor: 'BRL',
    adicionadoPorId: 'usr-1',
    adicionadoPor: usuario,
    ...overrides,
});

describe('grupoService — pretensões da viagem do grupo na moeda local (PULSO-TASK-234)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        awesomeApiProvider.getRatesForCodes.mockResolvedValue({ USD: { code: 'USD', bid: 5 } });
    });

    it('nova pretensão é gravada com moedaValor = moeda da viagem do grupo', async () => {
        grupoRepository.buscarPorId.mockResolvedValue(grupoBase());
        grupoRepository.criarDespesaViagem.mockResolvedValue({});

        await grupoService.criarDespesaViagemGrupo('usr-1', 'grupo-1', {
            categoria: 'PASSEIOS',
            valorEstimado: 100,
        });

        expect(grupoRepository.criarDespesaViagem).toHaveBeenCalledWith(
            expect.objectContaining({ viagemGrupoId: 'vg-1', valorEstimado: 100, moedaValor: 'USD' })
        );
    });

    it('editar o valor de pretensão legada (BRL) passa a gravar na moeda local', async () => {
        grupoRepository.buscarPorId.mockResolvedValue(grupoBase());
        grupoRepository.buscarDespesaViagem.mockResolvedValue(despesa());
        grupoRepository.atualizarDespesaViagem.mockResolvedValue({});

        await grupoService.editarDespesaViagemGrupo('usr-1', 'grupo-1', 'd1', { valorEstimado: 120 });

        expect(grupoRepository.atualizarDespesaViagem).toHaveBeenCalledWith('d1', {
            valorEstimado: 120,
            moedaValor: 'USD',
        });
    });

    it('editar sem mudar o valor mantém a moeda do registro', async () => {
        grupoRepository.buscarPorId.mockResolvedValue(grupoBase());
        grupoRepository.buscarDespesaViagem.mockResolvedValue(despesa());
        grupoRepository.atualizarDespesaViagem.mockResolvedValue({});

        await grupoService.editarDespesaViagemGrupo('usr-1', 'grupo-1', 'd1', {
            descricao: 'Hotel',
            valorEstimado: 500,
        });

        expect(grupoRepository.atualizarDespesaViagem).toHaveBeenCalledWith('d1', {
            descricao: 'Hotel',
            valorEstimado: 500,
        });
    });

    it('detalhe soma itens legados e novos em BRL e na moeda local', async () => {
        grupoRepository.buscarPorId.mockResolvedValue(
            grupoBase(
                viagemGrupo({
                    despesas: [despesa(), despesa({ id: 'd2', valorEstimado: '100.00', moedaValor: 'USD' })],
                })
            )
        );

        const result = await grupoService.obterGrupo('usr-1', 'grupo-1');

        expect(awesomeApiProvider.getRatesForCodes).toHaveBeenCalledWith(['USD']);
        expect(result.viagem.totalGrupo).toBe('1000.00');
        expect(result.viagem.totalGrupoMoeda).toBe('200.00');
        expect(result.viagem.cotacaoIndisponivel).toBe(false);
        expect(result.viagem.membros[0]).toMatchObject({ total: '1000.00', totalMoeda: '200.00' });
    });

    it('falha na cotação não derruba o detalhe e indica cotação indisponível', async () => {
        awesomeApiProvider.getRatesForCodes.mockRejectedValue(new Error('timeout'));
        grupoRepository.buscarPorId.mockResolvedValue(
            grupoBase(
                viagemGrupo({ despesas: [despesa({ valorEstimado: '100.00', moedaValor: 'USD' })] })
            )
        );

        const result = await grupoService.obterGrupo('usr-1', 'grupo-1');

        expect(result.viagem.cotacaoIndisponivel).toBe(true);
        expect(result.viagem.totalGrupoMoeda).toBe('100.00');
        expect(result.viagem.membros[0].despesas[0].valorBrl).toBeNull();
    });

    it('viagem em BRL ou sem pretensões não consulta cotação', async () => {
        grupoRepository.buscarPorId.mockResolvedValue(
            grupoBase(viagemGrupo({ moeda: 'BRL', despesas: [despesa()] }))
        );

        const result = await grupoService.obterGrupo('usr-1', 'grupo-1');

        expect(awesomeApiProvider.getRatesForCodes).not.toHaveBeenCalled();
        expect(result.viagem.totalGrupo).toBe('500.00');
        expect(result.viagem.cotacaoIndisponivel).toBe(false);
    });
});
