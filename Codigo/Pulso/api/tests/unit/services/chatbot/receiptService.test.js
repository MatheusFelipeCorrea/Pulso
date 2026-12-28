jest.mock('../../../../src/utils/logger', () => ({ info: jest.fn(), warn: jest.fn(), error: jest.fn() }));
jest.mock('../../../../src/services/ai/aiProviderRouter', () => ({ gerar: jest.fn() }));
jest.mock('../../../../src/services/chatbot/quickAddService', () => ({
    montarPrevias: jest.fn(),
    textoDasPrevias: jest.fn(),
}));

const aiProviderRouter = require('../../../../src/services/ai/aiProviderRouter');
const quickAddService = require('../../../../src/services/chatbot/quickAddService');
const { lerCupom, detectarTipoDaImagem, MAX_BYTES } = require('../../../../src/services/chatbot/receiptService');

const HOJE = '2026-12-24';
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(8)]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(4)]);

const iaLe = (dados) => aiProviderRouter.gerar.mockResolvedValue({ texto: '', dados, provedor: 'gemini', modelo: 'x' });

describe('receiptService (PULSO-TASK-281, RN-184)', () => {
    beforeEach(() => {
        quickAddService.montarPrevias.mockResolvedValue({ previas: [{ id: 'p1', valor: 87.9 }], avisos: [] });
        quickAddService.textoDasPrevias.mockReturnValue('Entendi: Despesa de R$ 87,90 (Mercado X).');
    });

    describe('detectarTipoDaImagem (pelos bytes, não pelo Content-Type)', () => {
        it('reconhece jpeg, png e webp', () => {
            expect(detectarTipoDaImagem(JPEG)).toBe('image/jpeg');
            expect(detectarTipoDaImagem(PNG)).toBe('image/png');
            expect(detectarTipoDaImagem(WEBP)).toBe('image/webp');
        });

        it('rejeita outros formatos e entradas inválidas', () => {
            expect(detectarTipoDaImagem(Buffer.from('%PDF-1.4 conteudo'))).toBeNull();
            expect(detectarTipoDaImagem(Buffer.from('<svg></svg>'))).toBeNull();
            expect(detectarTipoDaImagem('texto')).toBeNull();
        });
    });

    describe('validações de entrada', () => {
        it('exige arquivo', async () => {
            await expect(lerCupom('u1', {}, { hoje: HOJE })).rejects.toMatchObject({ statusCode: 400 });
            await expect(lerCupom('u1', { buffer: Buffer.alloc(0) }, { hoje: HOJE })).rejects.toMatchObject({ statusCode: 400 });
        });

        it('limita a 5 MB', async () => {
            const grande = Buffer.concat([JPEG, Buffer.alloc(MAX_BYTES)]);
            await expect(lerCupom('u1', { buffer: grande }, { hoje: HOJE })).rejects.toMatchObject({ statusCode: 400 });
        });

        it('exige formato de imagem real', async () => {
            await expect(lerCupom('u1', { buffer: Buffer.from('%PDF-1.4 conteudo') }, { hoje: HOJE })).rejects.toMatchObject({ statusCode: 400 });
            expect(aiProviderRouter.gerar).not.toHaveBeenCalled();
        });
    });

    describe('leitura', () => {
        it('envia a imagem à IA e monta a prévia de despesa', async () => {
            iaLe({ valor: 87.9, data: '2026-12-23', estabelecimento: 'Mercado X', categoriaSugerida: 'Alimentação' });
            const r = await lerCupom('u1', { buffer: JPEG }, { hoje: HOJE });

            const chamada = aiProviderRouter.gerar.mock.calls[0][0];
            expect(chamada.imagem).toEqual({ mimeType: 'image/jpeg', base64: JPEG.toString('base64') });
            expect(chamada.finalidade).toBe('chat-cupom');
            expect(quickAddService.montarPrevias).toHaveBeenCalledWith(
                'u1',
                [{ tipo: 'DESPESA', valor: 87.9, descricao: 'Mercado X', data: '2026-12-23', categoria: 'Alimentação', recurso: 'DINHEIRO' }],
                { hoje: HOJE }
            );
            expect(r.texto).toBe('Li o cupom: Despesa de R$ 87,90 (Mercado X).');
            expect(r.previas).toHaveLength(1);
        });

        it('sem data usa hoje e sem nome usa "Compra"', async () => {
            iaLe({ valor: 10, data: null, estabelecimento: null, categoriaSugerida: null });
            await lerCupom('u1', { buffer: PNG }, { hoje: HOJE });
            expect(quickAddService.montarPrevias.mock.calls[0][1][0]).toMatchObject({ data: HOJE, descricao: 'Compra' });
        });

        it('data de amanhã é ajustada para hoje (fuso)', async () => {
            iaLe({ valor: 10, data: '2026-12-25' });
            await lerCupom('u1', { buffer: PNG }, { hoje: HOJE });
            expect(quickAddService.montarPrevias.mock.calls[0][1][0].data).toBe(HOJE);
        });

        it.each([
            ['sem valor', { valor: null }],
            ['valor negativo', { valor: -5 }],
            ['valor absurdo', { valor: 99999999 }],
            ['data inválida', { valor: 10, data: '31/02/2026' }],
            ['data futura distante', { valor: 10, data: '2027-03-01' }],
            ['data muito antiga', { valor: 10, data: '2020-01-01' }],
            ['data com mais de 366 dias', { valor: 10, data: '2025-11-01' }],
            ['formato fora do esperado', { valor: 'abc' }],
        ])('devolve 422 quando %s', async (_nome, dados) => {
            iaLe(dados);
            await expect(lerCupom('u1', { buffer: JPEG }, { hoje: HOJE })).rejects.toMatchObject({ statusCode: 422 });
            expect(quickAddService.montarPrevias).not.toHaveBeenCalled();
        });

        it('422 quando a prévia não é montada', async () => {
            iaLe({ valor: 10 });
            quickAddService.montarPrevias.mockResolvedValue({ previas: [], avisos: [] });
            await expect(lerCupom('u1', { buffer: JPEG }, { hoje: HOJE })).rejects.toMatchObject({ statusCode: 422 });
        });
    });

    describe('falhas da IA', () => {
        it('503 vira mensagem amigável', async () => {
            aiProviderRouter.gerar.mockRejectedValue(Object.assign(new Error('Leitura de imagem indisponível'), { statusCode: 503 }));
            await expect(lerCupom('u1', { buffer: JPEG }, { hoje: HOJE })).rejects.toMatchObject({
                statusCode: 503,
                message: expect.stringContaining('indisponível'),
            });
        });

        it('outros erros sobem como estão', async () => {
            const erro = new Error('boom');
            aiProviderRouter.gerar.mockRejectedValue(erro);
            await expect(lerCupom('u1', { buffer: JPEG }, { hoje: HOJE })).rejects.toBe(erro);
        });
    });
});
