jest.mock('../../../../src/config/database', () => ({
    insightMensal: { findUnique: jest.fn(), upsert: jest.fn() },
    insightAcao: { findMany: jest.fn() },
}));
jest.mock('../../../../src/services/insights/insightGenerationService', () => ({ gerarPainel: jest.fn(), VERSAO_PAYLOAD: 3 }));

const prisma = require('../../../../src/config/database');
const { gerarPainel } = require('../../../../src/services/insights/insightGenerationService');
const { obterPainel, regenerarPainel, validarMes } = require('../../../../src/services/insights/insightPanelService');
const { todayInTimezone } = require('../../../../src/utils/dateTimezone');

const MES_ATUAL = todayInTimezone().slice(0, 7);
const painel = (extra = {}) => ({
    mes: MES_ATUAL,
    semDados: false,
    versao: 3,
    sugestoes: [
        { chave: 'ORCAMENTO:c1', tipo: 'ORCAMENTO', titulo: 'A', texto: 'a', acao: {} },
        { chave: 'META:RESERVA', tipo: 'META', titulo: 'B', texto: 'b', acao: {} },
    ],
    ...extra,
});
const registro = (payload, extra = {}) => ({
    payload,
    geradoPor: 'ia',
    provedor: 'gemini',
    modelo: 'm',
    atualizadoEm: new Date('2026-12-24T10:00:00.000Z'),
    ...extra,
});

describe('insightPanelService', () => {
    beforeEach(() => {
        prisma.insightAcao.findMany.mockResolvedValue([]);
        prisma.insightMensal.upsert.mockImplementation(async ({ create }) => registro(create.payload, { geradoPor: create.geradoPor }));
        gerarPainel.mockResolvedValue({ painel: painel(), geradoPor: 'regras', provedor: null, modelo: null });
    });

    describe('validarMes', () => {
        it('usa o mês atual por padrão e aceita até 12 meses para trás', () => {
            expect(validarMes(undefined, '2026-12-24')).toBe('2026-12');
            expect(validarMes('2025-12', '2026-12-24')).toBe('2025-12');
        });

        it('recusa formato inválido, mês futuro e mês antigo demais', () => {
            expect(() => validarMes('2026-13', '2026-12-24')).toThrow(/inválido/);
            expect(() => validarMes('abc', '2026-12-24')).toThrow(/inválido/);
            expect(() => validarMes('2027-01', '2026-12-24')).toThrow(/futuros/);
            expect(() => validarMes('2025-11', '2026-12-24')).toThrow(/últimos 12 meses/);
        });
    });

    describe('obterPainel', () => {
        it('primeiro acesso gera e guarda; não expõe provedor nem modelo', async () => {
            prisma.insightMensal.findUnique.mockResolvedValue(null);
            const resposta = await obterPainel('usuario-1');

            expect(gerarPainel).toHaveBeenCalledWith('usuario-1', MES_ATUAL);
            expect(prisma.insightMensal.upsert).toHaveBeenCalledTimes(1);
            expect(resposta).toMatchObject({ geradoPor: 'regras', atualizadoEm: '2026-12-24T10:00:00.000Z' });
            expect(resposta).not.toHaveProperty('provedor');
            expect(resposta).not.toHaveProperty('modelo');
        });

        it('segundo acesso usa o painel guardado e mescla o status das sugestões', async () => {
            prisma.insightMensal.findUnique.mockResolvedValue(registro(painel()));
            prisma.insightAcao.findMany.mockResolvedValue([{ chave: 'ORCAMENTO:c1', status: 'APLICADA', referenciaId: 'cat-1' }]);
            const resposta = await obterPainel('usuario-1');

            expect(gerarPainel).not.toHaveBeenCalled();
            expect(resposta.sugestoes).toEqual([
                expect.objectContaining({ chave: 'ORCAMENTO:c1', status: 'APLICADA', referenciaId: 'cat-1' }),
                expect.objectContaining({ chave: 'META:RESERVA', status: 'PENDENTE', referenciaId: null }),
            ]);
        });

        it('painel antigo sem o recorte de renda é refeito no acesso seguinte', async () => {
            prisma.insightMensal.findUnique.mockResolvedValue(registro(painel({ versao: 1 })));
            await obterPainel('usuario-1');

            expect(gerarPainel).toHaveBeenCalledTimes(1);
        });

        it('painel gerado durante o mês é refeito depois da virada (DEV-1-07)', async () => {
            const { deslocarMes } = require('../../../../src/services/insights/insightDates');
            const anterior = deslocarMes(MES_ATUAL, -1);
            prisma.insightMensal.findUnique.mockResolvedValue(registro(painel({ mes: anterior, mesAtual: true })));
            await obterPainel('usuario-1', anterior);
            expect(gerarPainel).toHaveBeenCalledWith('usuario-1', anterior);

            gerarPainel.mockClear();
            prisma.insightMensal.findUnique.mockResolvedValue(registro(painel({ mes: anterior, mesAtual: false })));
            await obterPainel('usuario-1', anterior);
            expect(gerarPainel).not.toHaveBeenCalled();
        });

        it('painel guardado sem dados é refeito no acesso seguinte', async () => {
            prisma.insightMensal.findUnique.mockResolvedValue(registro({ semDados: true, mes: MES_ATUAL }));
            await obterPainel('usuario-1');

            expect(gerarPainel).toHaveBeenCalledTimes(1);
        });

        it('painel sem dados volta sem consultar ações', async () => {
            gerarPainel.mockResolvedValue({ painel: { semDados: true, mes: MES_ATUAL }, geradoPor: 'regras', provedor: null, modelo: null });
            prisma.insightMensal.findUnique.mockResolvedValue(null);
            const resposta = await obterPainel('usuario-1');

            expect(resposta).toMatchObject({ semDados: true });
            expect(prisma.insightAcao.findMany).not.toHaveBeenCalled();
        });

        it('valida o mês antes de qualquer consulta', async () => {
            await expect(obterPainel('usuario-1', '2099-01')).rejects.toMatchObject({ statusCode: 400 });
            expect(prisma.insightMensal.findUnique).not.toHaveBeenCalled();
        });
    });

    describe('regenerarPainel', () => {
        it('sempre gera de novo, sem limite mensal', async () => {
            await regenerarPainel('usuario-1');
            await regenerarPainel('usuario-1');
            await regenerarPainel('usuario-1', MES_ATUAL);

            expect(gerarPainel).toHaveBeenCalledTimes(3);
            expect(prisma.insightMensal.upsert).toHaveBeenCalledTimes(3);
        });

        it('cliques simultâneos no mesmo mês compartilham uma única geração', async () => {
            let liberar;
            gerarPainel.mockImplementation(
                () => new Promise((resolve) => (liberar = () => resolve({ painel: painel(), geradoPor: 'ia', provedor: 'g', modelo: 'm' })))
            );
            const a = regenerarPainel('usuario-1');
            const b = regenerarPainel('usuario-1');
            await new Promise((r) => setImmediate(r));
            liberar();
            await Promise.all([a, b]);

            expect(gerarPainel).toHaveBeenCalledTimes(1);
        });
    });
});
