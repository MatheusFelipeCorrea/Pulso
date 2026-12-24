jest.mock('../../../../src/config/database', () => ({
    dicaFinanceira: { findMany: jest.fn() },
}));
jest.mock('../../../../src/services/gamification/conteudoQuizService', () => ({ garantirConteudo: jest.fn() }));
jest.mock('../../../../src/services/gamification/perfilQuizService', () => ({ montarPerfil: jest.fn() }));

const prisma = require('../../../../src/config/database');
const conteudoQuizService = require('../../../../src/services/gamification/conteudoQuizService');
const perfilQuizService = require('../../../../src/services/gamification/perfilQuizService');
const { DICAS } = require('../../../../prisma/seeds/financialTips');
const tipService = require('../../../../src/services/gamification/tipService');

const BANCO = DICAS.map((d) => ({ codigo: d.codigo, tema: d.tema, tags: d.tags, texto: d.texto }));

const dia = (n) => `2026-12-${String(n).padStart(2, '0')}`;

describe('tipService (PULSO-TASK-266)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        tipService.limparCache();
        prisma.dicaFinanceira.findMany.mockResolvedValue(BANCO);
        perfilQuizService.montarPerfil.mockResolvedValue({ tags: ['tem_divida', 'iniciante'] });
    });

    it('devolve a dica com tema legível e garante o conteúdo no banco', async () => {
        const dica = await tipService.obterDicaDoDia('u1', { hoje: dia(24) });
        expect(dica).toEqual({
            codigo: expect.stringMatching(/^DICA_[A-Z_]+_\d+$/),
            tema: expect.any(String),
            temaLabel: expect.any(String),
            texto: expect.any(String),
        });
        expect(conteudoQuizService.garantirConteudo).toHaveBeenCalled();
        expect(dica.temaLabel).not.toBe(dica.tema);
    });

    it('só sorteia dicas gerais ou do perfil do usuário', async () => {
        const escolhidas = new Set();
        for (let d = 1; d <= 28; d += 1) {
            tipService.limparCache();
            const { codigo } = await tipService.obterDicaDoDia('u1', { hoje: dia(d) });
            escolhidas.add(codigo);
        }
        const permitidas = BANCO.filter((b) => !b.tags.length || b.tags.some((t) => ['tem_divida', 'iniciante'].includes(t)));
        const codigosPermitidos = new Set(permitidas.map((p) => p.codigo));
        for (const codigo of escolhidas) expect(codigosPermitidos.has(codigo)).toBe(true);
    });

    it('não repete dica em 30 dias seguidos e é estável para o mesmo usuário e dia', async () => {
        const vistas = [];
        for (let d = 0; d < 30; d += 1) {
            tipService.limparCache();
            const data = new Date(Date.UTC(2026, 10, 25 + d)).toISOString().slice(0, 10);
            vistas.push((await tipService.obterDicaDoDia('u1', { hoje: data })).codigo);
        }
        expect(new Set(vistas).size).toBe(30);

        tipService.limparCache();
        const a = await tipService.obterDicaDoDia('u1', { hoje: dia(24) });
        tipService.limparCache();
        const b = await tipService.obterDicaDoDia('u1', { hoje: dia(24) });
        expect(a).toEqual(b);
    });

    it('usuários diferentes recebem ordens diferentes', async () => {
        const codigos = new Set();
        for (const u of ['a', 'b', 'c', 'd', 'e', 'f']) {
            codigos.add((await tipService.obterDicaDoDia(u, { hoje: dia(24) })).codigo);
        }
        expect(codigos.size).toBeGreaterThan(1);
    });

    it('guarda a dica do dia em memória: a segunda chamada não consulta o banco', async () => {
        await tipService.obterDicaDoDia('u1', { hoje: dia(24) });
        await tipService.obterDicaDoDia('u1', { hoje: dia(24) });
        expect(prisma.dicaFinanceira.findMany).toHaveBeenCalledTimes(1);
        expect(perfilQuizService.montarPerfil).toHaveBeenCalledTimes(1);

        await tipService.obterDicaDoDia('u1', { hoje: dia(25) });
        expect(prisma.dicaFinanceira.findMany).toHaveBeenCalledTimes(2);
    });

    it('perfil sem dicas compatíveis cai no banco inteiro; banco vazio devolve null', async () => {
        prisma.dicaFinanceira.findMany.mockResolvedValue([
            { codigo: 'DICA_X_01', tema: 'RESERVA', tags: ['viaja'], texto: 'Só para viajantes.' },
        ]);
        await expect(tipService.obterDicaDoDia('u1', { hoje: dia(24) })).resolves.toMatchObject({ codigo: 'DICA_X_01' });

        tipService.limparCache();
        prisma.dicaFinanceira.findMany.mockResolvedValue([]);
        await expect(tipService.obterDicaDoDia('u1', { hoje: dia(24) })).resolves.toBeNull();
    });
});
