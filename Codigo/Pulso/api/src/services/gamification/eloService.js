/**
 * Elos por XP acumulado (PULSO-EPIC-019, RF-081). Cada elo tem as divisões III, II e I;
 * `ELOS` lista os 18 degraus em ordem crescente com o XP mínimo de cada um.
 */
const TIERS = [
    { tier: 'BRONZE', nome: 'Bronze', limites: [0, 200, 500] },
    { tier: 'PRATA', nome: 'Prata', limites: [900, 1400, 2000] },
    { tier: 'OURO', nome: 'Ouro', limites: [2700, 3500, 4400] },
    { tier: 'PLATINA', nome: 'Platina', limites: [5400, 6600, 8000] },
    { tier: 'DIAMANTE', nome: 'Diamante', limites: [9600, 11500, 13700] },
    { tier: 'LENDARIO', nome: 'Lendário', limites: [16200, 19500, 23500] },
];

const DIVISOES = ['III', 'II', 'I'];

const ELOS = TIERS.flatMap(({ tier, nome, limites }) =>
    limites.map((xp, i) => ({
        tier,
        divisao: DIVISOES[i],
        rotulo: `${nome} ${DIVISOES[i]}`,
        xp,
    }))
);

const indiceDoElo = (xp) => {
    const total = Math.max(0, Math.floor(Number(xp) || 0));
    let indice = 0;
    for (let i = 0; i < ELOS.length; i += 1) {
        if (total >= ELOS[i].xp) indice = i;
    }
    return indice;
};

/** `{ tier, divisao, rotulo, inicio, proximo: { rotulo, xp } | null, progresso }` — progresso 0–100. */
const calcularElo = (xp) => {
    const total = Math.max(0, Math.floor(Number(xp) || 0));
    const indice = indiceDoElo(total);
    const atual = ELOS[indice];
    const seguinte = ELOS[indice + 1] ?? null;

    const progresso = seguinte
        ? Math.round(((total - atual.xp) / (seguinte.xp - atual.xp)) * 10000) / 100
        : 100;

    return {
        tier: atual.tier,
        divisao: atual.divisao,
        rotulo: atual.rotulo,
        inicio: atual.xp,
        proximo: seguinte ? { rotulo: seguinte.rotulo, xp: seguinte.xp } : null,
        progresso,
    };
};

/** true quando `xpDepois` cai num degrau acima do de `xpAntes`. */
const subiuDeElo = (xpAntes, xpDepois) => indiceDoElo(xpDepois) > indiceDoElo(xpAntes);

module.exports = {
    ELOS,
    calcularElo,
    subiuDeElo,
};
