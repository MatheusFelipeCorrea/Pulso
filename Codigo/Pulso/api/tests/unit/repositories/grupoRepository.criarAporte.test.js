const fs = require('fs');
const path = require('path');

jest.mock('../../../src/config/database', () => ({
    $transaction: jest.fn(),
}));

const prisma = require('../../../src/config/database');
const grupoRepository = require('../../../src/repositories/grupoRepository');

/**
 * PULSO-TASK-180 (BUG-01) / RN-119: aporte que atinge o alvo conclui a meta do grupo.
 */
describe('grupoRepository.criarAporte', () => {
    const montarTx = ({ valorAlvo, somaAportes, status = 'ATIVA' }) => ({
        $queryRaw: jest.fn().mockResolvedValue([]),
        metaGrupo: {
            findUnique: jest.fn().mockResolvedValue({ id: 'm1', nome: 'Viagem', valorAlvo, status }),
            update: jest.fn().mockResolvedValue({}),
        },
        aporteMetaGrupo: {
            create: jest.fn().mockResolvedValue({ id: 'a1' }),
            // 1ª soma: antes do aporte de 100; 2ª: já com ele
            aggregate: jest
                .fn()
                .mockResolvedValueOnce({ _sum: { valor: somaAportes - 100 } })
                .mockResolvedValue({ _sum: { valor: somaAportes } }),
        },
    });

    const executar = async (tx) => {
        prisma.$transaction.mockImplementation(async (fn) => fn(tx));
        return grupoRepository.criarAporte('m1', 'u1', { valor: 100, data: new Date('2026-12-01') });
    };

    beforeEach(() => jest.clearAllMocks());

    it('recusa o aporte que passa do alvo', async () => {
        const tx = montarTx({ valorAlvo: 500, somaAportes: 550 });

        const resultado = await executar(tx);

        expect(resultado.excedeu).toBe(true);
        expect(tx.aporteMetaGrupo.create).not.toHaveBeenCalled();
    });

    it('conclui a meta e grava concluidaEm quando o aporte atinge o alvo', async () => {
        const tx = montarTx({ valorAlvo: 500, somaAportes: 500 });

        const resultado = await executar(tx);

        expect(resultado.concluida).toBe(true);
        const { data } = tx.metaGrupo.update.mock.calls[0][0];
        expect(data.status).toBe('CONCLUIDA');
        expect(data.valorAtual).toBe(500);
        expect(data.concluidaEm).toBeInstanceOf(Date);
    });

    it('não conclui quando o total ainda está abaixo do alvo', async () => {
        const tx = montarTx({ valorAlvo: 500, somaAportes: 300 });

        const resultado = await executar(tx);

        expect(resultado.concluida).toBe(false);
        const { data } = tx.metaGrupo.update.mock.calls[0][0];
        expect(data).toEqual({ valorAtual: 300 });
    });

    it('não notifica de novo quando a meta já estava concluída', async () => {
        const tx = montarTx({ valorAlvo: 500, somaAportes: 600, status: 'CONCLUIDA' });

        const resultado = await executar(tx);

        expect(resultado.concluida).toBe(false);
    });

    it('mantém o schema consistente: todo campo gravado existe no model MetaGrupo', () => {
        const schema = fs.readFileSync(path.join(__dirname, '../../../prisma/schema.prisma'), 'utf8');
        const model = schema.match(/model MetaGrupo \{[\s\S]*?\n\}/)[0];
        expect(model).toMatch(/concluidaEm\s+DateTime\?\s+@map\("concluida_em"\)/);
    });
});
