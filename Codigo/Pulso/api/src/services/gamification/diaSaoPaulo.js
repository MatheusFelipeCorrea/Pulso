const { todayInTimezone, addDays } = require('../../utils/dateTimezone');

/** Dia civil de hoje em America/Sao_Paulo (`YYYY-MM-DD`). */
const hojeSp = () => todayInTimezone();

const diaAnterior = (dia) => addDays(dia, -1).toISOString().slice(0, 10);

/** Colunas `@db.Date` vêm e vão como meia-noite UTC. */
const diaParaDate = (dia) => new Date(`${dia}T00:00:00.000Z`);

const dateParaDia = (date) => (date ? new Date(date).toISOString().slice(0, 10) : null);

module.exports = {
    hojeSp,
    diaAnterior,
    diaParaDate,
    dateParaDia,
};
