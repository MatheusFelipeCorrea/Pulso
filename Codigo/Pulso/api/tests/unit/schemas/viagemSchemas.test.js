jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/repositories/viagemRepository', () => ({
    buscarPorId: jest.fn(),
    atualizar: jest.fn(),
}));

jest.mock('../../../src/providers/geonamesProvider', () => ({
    getPlace: jest.fn(),
}));

jest.mock('../../../src/services/tripDestinationImageService', () => ({
    attachCoverImage: jest.fn(),
}));

const { criarViagemSchema, editarViagemSchema } = require('../../../src/schemas/viagemSchemas');
const viagemService = require('../../../src/services/viagemService');
const viagemRepository = require('../../../src/repositories/viagemRepository');
const geonamesProvider = require('../../../src/providers/geonamesProvider');
const { attachCoverImage } = require('../../../src/services/tripDestinationImageService');

const VIAGEM_ID = 'ckviagem00000000000000001';

const destinoMetaGeoNames = {
    source: 'geonames',
    geonameId: 3462315,
    catalogId: 'GN-3462315',
    iata: 'POA',
    hubIata: 'POA',
    label: 'Gramado',
    region: 'Rio Grande do Sul',
    countryCode: 'BR',
    countryName: 'Brasil',
    moedaSugerida: 'BRL',
    domestic: true,
    lat: -29.37,
    lng: -50.87,
};

describe('viagemSchemas — destinoMeta do GeoNames (PULSO-TASK-213 / BUG-03)', () => {
    beforeEach(() => {
        attachCoverImage.mockImplementation(async (meta) => meta);
    });

    it('edição preserva os mesmos campos de destino aceitos na criação', () => {
        const criar = criarViagemSchema.safeParse({
            body: {
                destino: 'Gramado, Brasil',
                destinoMeta: destinoMetaGeoNames,
                moeda: 'BRL',
                dataPrevista: '2030-01-10',
            },
        });
        const editar = editarViagemSchema.safeParse({
            body: { destinoMeta: destinoMetaGeoNames },
            params: { id: VIAGEM_ID },
        });

        expect(criar.success).toBe(true);
        expect(editar.success).toBe(true);
        expect(editar.data.body.destinoMeta).toEqual(criar.data.body.destinoMeta);
        expect(editar.data.body.destinoMeta).toMatchObject({
            source: 'geonames',
            geonameId: 3462315,
            region: 'Rio Grande do Sul',
            lat: -29.37,
            lng: -50.87,
            hubIata: 'POA',
        });
    });

    it('editar viagem com destino do GeoNames (após validação) não responde 400', async () => {
        viagemRepository.buscarPorId.mockResolvedValue({ id: VIAGEM_ID });
        viagemRepository.atualizar.mockImplementation(async (id, usuarioId, payload) => ({
            id,
            usuarioId,
            moeda: 'BRL',
            dataPrevista: new Date('2030-01-10T12:00:00.000Z'),
            despesas: [],
            observacoes: [],
            ...payload,
        }));
        geonamesProvider.getPlace.mockResolvedValue(null);

        const parsed = editarViagemSchema.parse({
            body: { destinoMeta: destinoMetaGeoNames },
            params: { id: VIAGEM_ID },
        });

        await expect(
            viagemService.editarViagem('user-1', VIAGEM_ID, parsed.body)
        ).resolves.toBeDefined();

        expect(geonamesProvider.getPlace).toHaveBeenCalledWith(3462315);
        const payload = viagemRepository.atualizar.mock.calls[0][2];
        expect(payload.destino).toContain('Gramado');
        expect(payload.destinoMeta).toMatchObject({ source: 'geonames', geonameId: 3462315 });
    });
});
