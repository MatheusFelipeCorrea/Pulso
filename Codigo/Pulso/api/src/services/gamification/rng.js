/** PRNG semeado (mulberry32 sobre FNV-1a): a mesma semente dá sempre a mesma sequência. */
const criarRng = (semente) => {
    let h = 2166136261;
    for (const ch of semente) {
        h ^= ch.charCodeAt(0);
        h = Math.imul(h, 16777619);
    }
    let s = h >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

module.exports = { criarRng };
