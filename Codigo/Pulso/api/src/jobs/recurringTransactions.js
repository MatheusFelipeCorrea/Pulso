const prisma = require('../config/database');
const transactionRepository = require('../repositories/transactionRepository');
const logger = require('../utils/logger');
const {
    formatDateOnly,
    todayInTimezone,
    parseVencimentoDate,
    addDays,
    endOfDayInTimezone,
} = require('../utils/dateTimezone');

/**
 * Quantos dias para trás o job recupera ocorrências perdidas (servidor dormindo ou fora do ar).
 * Curto de propósito: não despeja meses antigos no extrato de quem já lançou à mão.
 */
const DIAS_RECUPERACAO = 7;

const partes = (iso) => iso.split('-').map(Number);
const ultimoDiaDoMes = (ano, mes) => new Date(Date.UTC(ano, mes, 0)).getUTCDate();
const diaDaSemana = (iso) => new Date(`${iso}T12:00:00.000Z`).getUTCDay();
const diasEntre = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/** `dia` (YYYY-MM-DD, fuso de São Paulo) é uma ocorrência da regra iniciada em `base`? */
const ocorreEm = (regra, base, dia) => {
    if (!regra) return false;

    // A mãe já é o lançamento da sua própria data: a primeira filha só nasce no período
    // seguinte, senão o valor conta duas vezes (BUG-05, PULSO-TASK-185).
    if (dia <= base) return false;

    const until = regra.match(/UNTIL=(\d{4})(\d{2})(\d{2})/);
    if (until && dia > `${until[1]}-${until[2]}-${until[3]}`) return false;

    const [, mesBase, diaBase] = partes(base);
    const [ano, mes, diaDoMes] = partes(dia);

    if (regra.includes('FREQ=WEEKLY')) {
        const intervalo = Number(regra.match(/INTERVAL=(\d+)/)?.[1] ?? 1);
        const semanas = Math.floor(diasEntre(base, dia) / 7);
        return diaDaSemana(dia) === diaDaSemana(base) && semanas % intervalo === 0;
    }

    // BUG-08 (PULSO-TASK-188): séries nos dias 29–31 caem no último dia dos meses mais curtos.
    const diaAlvo = Math.min(diaBase, ultimoDiaDoMes(ano, mes));
    if (regra.includes('FREQ=MONTHLY')) return diaDoMes === diaAlvo;
    if (regra.includes('FREQ=YEARLY')) return mes === mesBase && diaDoMes === diaAlvo;

    return false;
};

/** Ocorrências a gerar: hoje e os dias perdidos, sem voltar antes do cadastro da mãe. */
const diasPendentes = (mae, hoje) => {
    const base = formatDateOnly(mae.data);
    const cadastro = mae.criadoEm ? formatDateOnly(mae.criadoEm) : null;
    const dias = [];
    for (let atras = DIAS_RECUPERACAO; atras >= 0; atras -= 1) {
        const dia = formatDateOnly(addDays(hoje, -atras));
        if (atras > 0 && cadastro && dia < cadastro) continue;
        if (ocorreEm(mae.regraRecorrencia, base, dia)) dias.push(dia);
    }
    return dias;
};

/**
 * Registro da ocorrência em `insights_acoes` (chave única): impede duplicar quando o node-cron e o
 * `/cron/daily` rodam juntos e evita recriar um lançamento que o usuário apagou.
 */
const reserva = (mae, dia) => ({
    usuarioId: mae.usuarioId,
    mesReferencia: new Date(`${dia.slice(0, 7)}-01T00:00:00.000Z`),
    chave: `REC:${mae.id}:${dia}`,
});

const reservar = async (mae, dia) => {
    try {
        await prisma.insightAcao.create({ data: { ...reserva(mae, dia), tipo: 'RECORRENCIA', status: 'GERADA' } });
        return true;
    } catch (error) {
        if (error?.code === 'P2002') return false;
        throw error;
    }
};

const gerarOcorrencia = async (mae, dia) => {
    if (!(await reservar(mae, dia))) return false;

    try {
        // Cobre as filhas antigas, gravadas à meia-noite UTC pelo servidor.
        const existente = await prisma.transacao.findFirst({
            where: {
                paiId: mae.id,
                data: { gte: new Date(`${dia}T00:00:00.000Z`), lte: endOfDayInTimezone(dia) },
            },
        });
        if (existente) return false;

        const filha = await transactionRepository.criar({
            usuarioId: mae.usuarioId,
            categoriaId: mae.categoriaId,
            tipo: mae.tipo,
            recurso: mae.recurso,
            recursoDestino: mae.recursoDestino ?? null,
            valor: mae.valor,
            descricao: mae.descricao,
            data: parseVencimentoDate(dia),
            recorrente: false,
            regraRecorrencia: null,
            paiId: mae.id,
        });

        const tagIds = mae.tags?.map((t) => t.tagId) ?? [];
        if (tagIds.length) {
            await transactionRepository.vincularTags(filha.id, tagIds);
        }
        return true;
    } catch (error) {
        await prisma.insightAcao.deleteMany({ where: reserva(mae, dia) });
        throw error;
    }
};

const runRecurringTransactions = async () => {
    const maes = await transactionRepository.listarRecorrentesMae();
    const hoje = todayInTimezone();
    let criadas = 0;

    for (const mae of maes) {
        for (const dia of diasPendentes(mae, hoje)) {
            if (await gerarOcorrencia(mae, dia)) criadas += 1;
        }
    }

    if (criadas > 0) {
        logger.info(`🔄 Transações recorrentes geradas: ${criadas}`);
    }
};

module.exports = { runRecurringTransactions, DIAS_RECUPERACAO };
