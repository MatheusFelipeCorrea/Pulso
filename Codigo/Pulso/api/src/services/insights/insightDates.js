/** Aritmética de meses "YYYY-MM" usada por Insights (sem dependências de banco). */
const deslocarMes = (mes, delta) => {
    const [ano, m] = mes.split('-').map(Number);
    const data = new Date(Date.UTC(ano, m - 1 + delta, 1));
    return `${data.getUTCFullYear()}-${String(data.getUTCMonth() + 1).padStart(2, '0')}`;
};

const listaDeMeses = (mesFinal, quantidade) =>
    Array.from({ length: quantidade }, (_, i) => deslocarMes(mesFinal, i - quantidade + 1));

module.exports = { deslocarMes, listaDeMeses };
