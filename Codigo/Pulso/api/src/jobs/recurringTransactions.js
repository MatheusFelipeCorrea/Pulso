const prisma = require('../config/database');
const transactionRepository = require('../repositories/transactionRepository');
const logger = require('../utils/logger');

const startOfDay = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

const ultimoDiaDoMes = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

/** Dia da ocorrência no mês de `referencia`: o dia da base, limitado ao último dia do mês. */
const diaAlvoNoMes = (base, referencia) => Math.min(base.getDate(), ultimoDiaDoMes(referencia));

/** Verifica se hoje é um dia de ocorrência simples baseado na RRULE básica */
const isOccurrenceToday = (regra, dataBase) => {
    if (!regra) return false;

    const hoje = startOfDay(new Date());
    const base = startOfDay(dataBase);

    // A mãe já é o lançamento da sua própria data: a primeira filha só nasce no período
    // seguinte, senão o valor conta duas vezes (BUG-05, PULSO-TASK-185).
    if (hoje <= base) return false;

    if (regra.includes('UNTIL=')) {
        const untilMatch = regra.match(/UNTIL=(\d{8})/);
        if (untilMatch) {
            const y = untilMatch[1].slice(0, 4);
            const m = untilMatch[1].slice(4, 6);
            const d = untilMatch[1].slice(6, 8);
            const until = startOfDay(new Date(`${y}-${m}-${d}T12:00:00`));
            if (hoje > until) return false;
        }
    }

    if (regra.includes('FREQ=WEEKLY')) {
        const intervalMatch = regra.match(/INTERVAL=(\d+)/);
        const interval = intervalMatch ? Number(intervalMatch[1]) : 1;
        const diffWeeks = Math.floor((hoje - base) / (7 * 24 * 60 * 60 * 1000));
        return diffWeeks >= 0 && diffWeeks % interval === 0 && hoje.getDay() === base.getDay();
    }

    // BUG-08 (PULSO-TASK-188): séries nos dias 29–31 caem no último dia dos meses mais curtos.
    if (regra.includes('FREQ=MONTHLY')) {
        return hoje.getDate() === diaAlvoNoMes(base, hoje) && hoje >= base;
    }

    if (regra.includes('FREQ=YEARLY')) {
        return (
            hoje.getMonth() === base.getMonth() &&
            hoje.getDate() === diaAlvoNoMes(base, hoje) &&
            hoje >= base
        );
    }

    return false;
};

const runRecurringTransactions = async () => {
    const maes = await transactionRepository.listarRecorrentesMae();
    let criadas = 0;

    for (const mae of maes) {
        if (!isOccurrenceToday(mae.regraRecorrencia, mae.data)) continue;

        const existente = await prisma.transacao.findFirst({
            where: {
                paiId: mae.id,
                data: {
                    gte: startOfDay(new Date()),
                    lte: new Date(startOfDay(new Date()).getTime() + 86400000 - 1),
                },
            },
        });

        if (existente) continue;

        const filha = await transactionRepository.criar({
            usuarioId: mae.usuarioId,
            categoriaId: mae.categoriaId,
            tipo: mae.tipo,
            recurso: mae.recurso,
            recursoDestino: mae.recursoDestino ?? null,
            valor: mae.valor,
            descricao: mae.descricao,
            data: startOfDay(new Date()),
            recorrente: false,
            regraRecorrencia: null,
            paiId: mae.id,
        });

        const tagIds = mae.tags?.map((t) => t.tagId) ?? [];
        if (tagIds.length) {
            await transactionRepository.vincularTags(filha.id, tagIds);
        }

        criadas += 1;
    }

    if (criadas > 0) {
        logger.info(`🔄 Transações recorrentes geradas: ${criadas}`);
    }
};

module.exports = { runRecurringTransactions };
