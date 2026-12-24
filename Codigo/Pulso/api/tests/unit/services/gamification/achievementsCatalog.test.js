const { CONQUISTAS, CATEGORIAS, XP_POR_RARIDADE } = require('../../../../src/services/gamification/achievementsCatalog');
const { TIPOS, FONTES } = require('../../../../src/services/gamification/achievementEvaluator');
const { REGRAS_MES } = require('../../../../src/services/gamification/achievementRules');

const EXCECOES_XP = { STREAK_90: 75, STREAK_365: 200, ANO_NO_AZUL: 200, LENDA: 200 };

describe('achievementsCatalog (PULSO-TASK-257)', () => {
    it('tem 76 conquistas com códigos únicos', () => {
        expect(CONQUISTAS).toHaveLength(76);
        expect(new Set(CONQUISTAS.map((c) => c.codigo)).size).toBe(76);
    });

    it('quantidade por categoria bate com o card', () => {
        const porCategoria = Object.fromEntries(
            CATEGORIAS.map((cat) => [cat, CONQUISTAS.filter((c) => c.categoria === cat).length])
        );
        expect(porCategoria).toEqual({
            PRIMEIROS_PASSOS: 8,
            CONSTANCIA: 10,
            REGISTRO: 8,
            ORCAMENTO: 8,
            METAS: 8,
            DIVIDAS: 6,
            ECONOMIA: 8,
            CONHECIMENTO: 8,
            DESAFIOS: 5,
            VIAGENS_GRUPOS: 5,
            ELOS: 2,
        });
    });

    it('mantém os códigos do catálogo antigo (quem já desbloqueou não perde)', () => {
        const codigos = CONQUISTAS.map((c) => c.codigo);
        expect(codigos).toEqual(expect.arrayContaining(['PRIMEIRA_TRANSACAO', 'STREAK_7', 'PRIMEIRA_META']));
    });

    it('XP segue a raridade, com as exceções do card', () => {
        for (const c of CONQUISTAS) {
            expect(c.recompensaXp).toBe(EXCECOES_XP[c.codigo] ?? XP_POR_RARIDADE[c.raridade]);
        }
    });

    it('raridade, categoria e critério são válidos e avaliáveis', () => {
        for (const c of CONQUISTAS) {
            expect(Object.keys(XP_POR_RARIDADE)).toContain(c.raridade);
            expect(CATEGORIAS).toContain(c.categoria);
            expect(TIPOS[c.criterio.tipo]).toBeDefined();
            if (c.criterio.tipo === 'CONTAGEM') expect(FONTES[c.criterio.fonte]).toBeDefined();
            if (c.criterio.regra) expect(REGRAS_MES[c.criterio.regra]).toBeDefined();
            expect(c.icone).toMatch(/^[A-Z][A-Za-z]+$/);
        }
    });

    it('ordem agrupa por categoria e é única', () => {
        expect(new Set(CONQUISTAS.map((c) => c.ordem)).size).toBe(76);
        const ordens = CONQUISTAS.map((c) => c.ordem);
        expect([...ordens].sort((a, b) => a - b)).toEqual(ordens);
    });
});
