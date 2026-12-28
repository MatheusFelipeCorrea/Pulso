jest.mock('../../../src/config/database', () => ({
    regraCategorizacao: { findMany: jest.fn(), upsert: jest.fn(), deleteMany: jest.fn() },
}));

const prisma = require('../../../src/config/database');
const { chaveDescricao } = require('../../../src/utils/chaveDescricao');
const { encontrarRegra, aprender } = require('../../../src/services/categoryLearningService');

beforeEach(() => jest.clearAllMocks());

describe('chaveDescricao (RF-159)', () => {
    it('tira acentos, números e termos de extrato', () => {
        expect(chaveDescricao('PIX Enviado - João Silva 12/12')).toBe('joao silva');
        expect(chaveDescricao('COMPRA CARTAO IFOOD *1234')).toBe('ifood');
    });

    it('devolve null quando não sobra nada que identifique', () => {
        expect(chaveDescricao('PIX 000123')).toBeNull();
        expect(chaveDescricao(null)).toBeNull();
    });
});

describe('encontrarRegra', () => {
    const regras = [
        { tipo: 'DESPESA', chave: 'ifood', categoriaId: 'alim' },
        { tipo: 'DESPESA', chave: 'ifood mercado', categoriaId: 'mercado' },
    ];

    it('prefere a regra mais específica contida na descrição', () => {
        expect(encontrarRegra('IFOOD MERCADO CENTRO', 'DESPESA', regras)).toBe('mercado');
        expect(encontrarRegra('IFOOD SABOR', 'DESPESA', regras)).toBe('alim');
    });

    it('não mistura tipos nem casa pedaço de palavra', () => {
        expect(encontrarRegra('IFOOD', 'RECEITA', regras)).toBeNull();
        expect(encontrarRegra('IFOODIE', 'DESPESA', regras)).toBeNull();
    });
});

describe('aprender', () => {
    it('grava a categoria escolhida', async () => {
        await aprender('u1', { descricao: 'IFOOD 12', tipo: 'DESPESA', categoria: { id: 'c1', nome: 'Lazer' } });
        expect(prisma.regraCategorizacao.upsert).toHaveBeenCalledWith(
            expect.objectContaining({ update: { categoriaId: 'c1' } })
        );
    });

    it('apaga a regra quando o usuário volta para Outros', async () => {
        await aprender('u1', { descricao: 'IFOOD', tipo: 'DESPESA', categoria: { id: 'o', nome: 'Outros' } });
        expect(prisma.regraCategorizacao.deleteMany).toHaveBeenCalled();
        expect(prisma.regraCategorizacao.upsert).not.toHaveBeenCalled();
    });

    it('não propaga falha de gravação', async () => {
        prisma.regraCategorizacao.upsert.mockRejectedValue(new Error('x'));
        await expect(
            aprender('u1', { descricao: 'IFOOD', tipo: 'DESPESA', categoria: { id: 'c1', nome: 'Lazer' } })
        ).resolves.toBeUndefined();
    });
});
