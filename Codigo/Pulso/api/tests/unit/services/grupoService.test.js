jest.mock('../../../src/repositories/grupoRepository');
jest.mock('../../../src/services/tripDestinationImageService', () => ({
    attachCoverImage: jest.fn(async (meta) => meta),
}));

const grupoRepository = require('../../../src/repositories/grupoRepository');
const {
    normalizarCodigoConvite,
    CODIGO_REGEX,
    atualizarModoDivisao,
    criarViagemGrupo,
    criarMetasGrupo,
    registrarAporteGrupo,
} = require('../../../src/services/grupoService');

const grupoBase = (overrides = {}) => ({
    id: 'grupo-1',
    nome: 'Viagem em grupo',
    descricao: null,
    codigoConvite: 'PULSO-X7K2',
    urlImagem: null,
    modoDivisao: 'PRETENSAO',
    criador: { id: 'usr-1', nome: 'Matheus', urlAvatar: null },
    membros: [
        { usuarioId: 'usr-1', papel: 'ADMIN', entrouEm: new Date(), usuario: { id: 'usr-1', nome: 'Matheus', urlAvatar: null } },
    ],
    viagens: [],
    metas: [],
    mensagens: [],
    criadoEm: new Date('2026-01-01T12:00:00.000Z'),
    atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
    ...overrides,
});

describe('grupoService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('normaliza código de convite', () => {
        expect(normalizarCodigoConvite(' pulso-x7k2 ')).toBe('PULSO-X7K2');
        expect(CODIGO_REGEX.test('PULSO-X7K2')).toBe(true);
        expect(CODIGO_REGEX.test('PULSO-X7')).toBe(false);
    });

    it('atualiza o modo de divisão do grupo', async () => {
        grupoRepository.buscarPorId
            .mockResolvedValueOnce(grupoBase())
            .mockResolvedValueOnce(grupoBase({ modoDivisao: 'IGUAL' }));
        grupoRepository.atualizar.mockResolvedValue(grupoBase({ modoDivisao: 'IGUAL' }));

        const result = await atualizarModoDivisao('usr-1', 'grupo-1', 'IGUAL');

        expect(grupoRepository.atualizar).toHaveBeenCalledWith('grupo-1', { modoDivisao: 'IGUAL' });
        expect(result.modoDivisao).toBe('IGUAL');
    });

    it('rejeita atualizar modo de divisão se o usuário não pertence ao grupo', async () => {
        grupoRepository.buscarPorId.mockResolvedValue(null);

        await expect(atualizarModoDivisao('usr-2', 'grupo-1', 'IGUAL')).rejects.toMatchObject({
            statusCode: 404,
        });
    });

    describe('permissões de admin (RN-114, PULSO-TASK-178)', () => {
        const grupoComMembroComum = () =>
            grupoBase({
                membros: [
                    ...grupoBase().membros,
                    {
                        usuarioId: 'usr-2',
                        papel: 'MEMBRO',
                        entrouEm: new Date(),
                        usuario: { id: 'usr-2', nome: 'Ana', urlAvatar: null },
                    },
                ],
            });

        it('membro comum não troca o modo de divisão (403)', async () => {
            grupoRepository.buscarPorId.mockResolvedValue(grupoComMembroComum());

            await expect(atualizarModoDivisao('usr-2', 'grupo-1', 'IGUAL')).rejects.toMatchObject({
                statusCode: 403,
            });
            expect(grupoRepository.atualizar).not.toHaveBeenCalled();
        });

        it('membro comum não vincula viagem (403)', async () => {
            grupoRepository.buscarPorId.mockResolvedValue(grupoComMembroComum());

            await expect(
                criarViagemGrupo('usr-2', 'grupo-1', {
                    destino: 'Lisboa',
                    moeda: 'EUR',
                    dataPrevista: '2027-01-10',
                })
            ).rejects.toMatchObject({ statusCode: 403 });
            expect(grupoRepository.criarViagem).not.toHaveBeenCalled();
        });

        it('membro comum não cria metas (403)', async () => {
            grupoRepository.buscarPorId.mockResolvedValue(grupoComMembroComum());

            await expect(
                criarMetasGrupo('usr-2', 'grupo-1', [
                    { nome: 'Hotel', valorAlvo: 1000, prazo: '2027-01-01' },
                ])
            ).rejects.toMatchObject({ statusCode: 403 });
            expect(grupoRepository.criarMetas).not.toHaveBeenCalled();
        });

        it('admin vincula viagem', async () => {
            grupoRepository.buscarPorId.mockResolvedValue(grupoComMembroComum());
            grupoRepository.contarViagens.mockResolvedValue(0);
            grupoRepository.criarViagem.mockResolvedValue({});

            await criarViagemGrupo('usr-1', 'grupo-1', {
                destino: 'Lisboa',
                moeda: 'EUR',
                dataPrevista: '2027-01-10',
                destinoMeta: { capa: 'x' },
            });

            expect(grupoRepository.criarViagem).toHaveBeenCalledWith(
                'grupo-1',
                expect.objectContaining({ destino: 'Lisboa', moeda: 'EUR' })
            );
        });

        it('membro comum continua registrando aporte em meta do grupo', async () => {
            grupoRepository.buscarPorId.mockResolvedValue(grupoComMembroComum());
            grupoRepository.buscarMetaDoGrupo.mockResolvedValue({ id: 'meta-1' });
            grupoRepository.criarAporte.mockResolvedValue({ concluida: false });

            await registrarAporteGrupo('usr-2', 'grupo-1', 'meta-1', { valor: 50, data: '2026-12-01' });

            expect(grupoRepository.criarAporte).toHaveBeenCalledWith('meta-1', 'usr-2', expect.any(Object));
        });
    });
});
