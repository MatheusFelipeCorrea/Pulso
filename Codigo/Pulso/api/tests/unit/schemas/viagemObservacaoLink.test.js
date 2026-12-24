jest.mock('../../../src/services/gamification/eventosService', () => ({
    aposTransacaoCriada: jest.fn(),
    aposMetaConcluida: jest.fn(),
    aposEvento: jest.fn(),
}));
jest.mock('../../../src/repositories/viagemRepository', () => ({
    buscarPorId: jest.fn(),
    buscarObservacao: jest.fn(),
    criarObservacao: jest.fn(),
    atualizarObservacao: jest.fn(),
}));

const {
    observacaoBodySchema,
    editarObservacaoSchema,
} = require('../../../src/schemas/viagemSchemas');
const { isHttpUrl } = require('../../../src/utils/httpUrl');
const viagemService = require('../../../src/services/viagemService');
const viagemRepository = require('../../../src/repositories/viagemRepository');

const VIAGEM_ID = 'ckviagem00000000000000001';
const ESQUEMAS_PERIGOSOS = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(document.cookie)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'ftp://exemplo.com/arquivo',
];

describe('linkUrl das observações de viagem (PULSO-TASK-176 / SEC-13)', () => {
    it.each(ESQUEMAS_PERIGOSOS)('schema de criação rejeita %s', (linkUrl) => {
        const result = observacaoBodySchema.safeParse({ body: { titulo: 'Dica', linkUrl } });
        expect(result.success).toBe(false);
    });

    it.each(ESQUEMAS_PERIGOSOS)('schema de edição rejeita %s', (linkUrl) => {
        const result = editarObservacaoSchema.safeParse({ body: { linkUrl } });
        expect(result.success).toBe(false);
    });

    it.each(['https://exemplo.com/roteiro', 'http://exemplo.com', '', null])(
        'schema aceita %p',
        (linkUrl) => {
            expect(observacaoBodySchema.safeParse({ body: { titulo: 'Dica', linkUrl } }).success).toBe(true);
            expect(editarObservacaoSchema.safeParse({ body: { linkUrl } }).success).toBe(true);
        }
    );

    it('isHttpUrl só aceita http e https', () => {
        expect(isHttpUrl('https://a.com')).toBe(true);
        expect(isHttpUrl('http://a.com')).toBe(true);
        expect(isHttpUrl('javascript:alert(1)')).toBe(false);
        expect(isHttpUrl('não é url')).toBe(false);
        expect(isHttpUrl(undefined)).toBe(false);
    });

    it('service recusa javascript: ao criar observação mesmo sem o schema', async () => {
        viagemRepository.buscarPorId.mockResolvedValue({ id: VIAGEM_ID });

        await expect(
            viagemService.criarObservacao('user-1', VIAGEM_ID, {
                titulo: 'Dica',
                linkUrl: 'javascript:alert(1)',
            })
        ).rejects.toMatchObject({ statusCode: 400 });
        expect(viagemRepository.criarObservacao).not.toHaveBeenCalled();
    });

    it('service recusa javascript: ao editar observação mesmo sem o schema', async () => {
        viagemRepository.buscarPorId.mockResolvedValue({ id: VIAGEM_ID });
        viagemRepository.buscarObservacao.mockResolvedValue({ id: 'obs-1', checklist: [] });

        await expect(
            viagemService.editarObservacao('user-1', VIAGEM_ID, 'obs-1', {
                linkUrl: 'javascript:alert(1)',
            })
        ).rejects.toMatchObject({ statusCode: 400 });
        expect(viagemRepository.atualizarObservacao).not.toHaveBeenCalled();
    });
});
