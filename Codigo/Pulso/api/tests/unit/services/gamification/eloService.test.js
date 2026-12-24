const { ELOS, calcularElo, subiuDeElo } = require('../../../../src/services/gamification/eloService');

describe('eloService (PULSO-TASK-254)', () => {
    it('tem 18 degraus em ordem crescente, de Bronze III a Lendário I', () => {
        expect(ELOS).toHaveLength(18);
        expect(ELOS[0]).toMatchObject({ rotulo: 'Bronze III', xp: 0 });
        expect(ELOS[17]).toMatchObject({ rotulo: 'Lendário I', xp: 23500 });
        ELOS.slice(1).forEach((elo, i) => expect(elo.xp).toBeGreaterThan(ELOS[i].xp));
    });

    it.each(ELOS.map((elo, i) => [elo.rotulo, elo.xp, ELOS[i - 1]?.rotulo ?? null]))(
        '%s começa em %i XP (um a menos ainda é o degrau anterior)',
        (rotulo, xp, anterior) => {
            expect(calcularElo(xp).rotulo).toBe(rotulo);
            if (anterior) expect(calcularElo(xp - 1).rotulo).toBe(anterior);
        }
    );

    it('devolve início, próximo degrau e progresso do contrato', () => {
        expect(calcularElo(3150)).toEqual({
            tier: 'OURO',
            divisao: 'III',
            rotulo: 'Ouro III',
            inicio: 2700,
            proximo: { rotulo: 'Ouro II', xp: 3500 },
            progresso: 56.25,
        });
    });

    it('no topo não há próximo degrau e o progresso é 100', () => {
        expect(calcularElo(50000)).toMatchObject({ rotulo: 'Lendário I', proximo: null, progresso: 100 });
    });

    it('XP inválido ou negativo conta como zero', () => {
        expect(calcularElo(-10).rotulo).toBe('Bronze III');
        expect(calcularElo(undefined)).toMatchObject({ rotulo: 'Bronze III', progresso: 0 });
    });

    it('subiuDeElo só quando muda de degrau', () => {
        expect(subiuDeElo(195, 200)).toBe(true);
        expect(subiuDeElo(200, 205)).toBe(false);
        expect(subiuDeElo(4390, 9700)).toBe(true);
    });
});
