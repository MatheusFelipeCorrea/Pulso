const prisma = require('../../config/database');
const budgetService = require('../budgetService');
const notificationService = require('../notificationService');
const { mergeWhere, whereExcluiAjusteSaldoImportacao } = require('../../repositories/transactionRepository');
const { startOfDayInTimezone, endOfDayInTimezone, todayInTimezone } = require('../../utils/dateTimezone');

/**
 * Resumo semanal por notificação (PULSO-FEAT-118, RN-187): texto montado por regras, só para quem
 * teve movimento nos últimos 7 dias, um por usuário por semana.
 */

const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const somarDias = (iso, dias) => {
    const [ano, mes, dia] = iso.split('-').map(Number);
    const data = new Date(Date.UTC(ano, mes - 1, dia + dias, 12));
    return data.toISOString().slice(0, 10);
};

const diaDaSemana = (iso) => new Date(`${iso}T12:00:00.000Z`).getUTCDay();

/** Segunda-feira da semana de `hoje` (as semanas do app começam na segunda). */
const segundaDaSemana = (hoje) => somarDias(hoje, -((diaDaSemana(hoje) + 6) % 7));

const buscarSemana = (usuarioId, inicio, fim) =>
    prisma.transacao.findMany({
        where: mergeWhere(
            { usuarioId, data: { gte: startOfDayInTimezone(inicio), lte: endOfDayInTimezone(fim) } },
            whereExcluiAjusteSaldoImportacao
        ),
        select: { tipo: true, valor: true, categoria: { select: { nome: true } } },
    });

const totalDespesas = (transacoes) =>
    transacoes.filter((t) => t.tipo === 'DESPESA').reduce((acc, t) => acc + Number(t.valor ?? 0), 0);

/** Resumo da semana que terminou ontem; `null` se não houve movimento nela. */
const montarResumoSemanal = async (usuarioId, { hoje = todayInTimezone() } = {}) => {
    const fim = somarDias(hoje, -1);
    const inicio = somarDias(hoje, -7);
    const [semana, anterior] = await Promise.all([
        buscarSemana(usuarioId, inicio, fim),
        buscarSemana(usuarioId, somarDias(hoje, -14), somarDias(hoje, -8)),
    ]);
    if (!semana.length) return null;

    const gasto = totalDespesas(semana);
    const gastoAnterior = totalDespesas(anterior);
    const porCategoria = {};
    for (const t of semana.filter((x) => x.tipo === 'DESPESA')) {
        const nome = t.categoria?.nome ?? 'Sem categoria';
        porCategoria[nome] = (porCategoria[nome] ?? 0) + Number(t.valor ?? 0);
    }
    const [topNome, topValor] = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0] ?? [];

    const partes = [`Na última semana você gastou ${brl(gasto)}`];
    if (gastoAnterior > 0) {
        const variacao = Math.round(((gasto - gastoAnterior) / gastoAnterior) * 100);
        partes[0] += variacao === 0 ? ', igual à semana anterior.' : `, ${Math.abs(variacao)}% ${variacao > 0 ? 'a mais' : 'a menos'} que na anterior.`;
    } else {
        partes[0] += '.';
    }
    if (topNome) partes.push(`Mais pesou: ${topNome} (${brl(topValor)}).`);

    try {
        const status = await budgetService.obterStatusOrcamento(usuarioId, { mes: hoje.slice(0, 7) });
        const alerta = (status.categorias ?? []).find((c) => c.percentualUsado >= 80);
        if (alerta) partes.push(`Atenção: o orçamento de ${alerta.categoriaNome} está em ${Math.round(alerta.percentualUsado)}%.`);
    } catch {
        // orçamento é só um complemento do resumo
    }

    return { texto: partes.join(' '), gasto, gastoAnterior, inicio, fim };
};

const jaEnviado = (usuarioId, chave) =>
    prisma.notificacao.findFirst({
        where: { usuarioId, tipo: 'INSIGHT_IA', metadados: { path: ['chave'], equals: chave } },
        select: { id: true },
    });

const RESERVA_AVISO_MS = 10 * 60 * 1000;

/**
 * DEV-1-22: a chave única de `insights_acoes` garante um único aviso por usuário e período,
 * mesmo com dois disparos simultâneos do job.
 */
const enviarUmaVez = async (usuarioId, chave, enviar) => {
    if (await jaEnviado(usuarioId, chave)) return null;

    const periodo = chave.split(':')[1].slice(0, 7);
    const reserva = { usuarioId, mesReferencia: new Date(`${periodo}-01T00:00:00.000Z`), chave: `AVISO:${chave}` };
    try {
        await prisma.insightAcao.create({ data: { ...reserva, tipo: 'AVISO', status: 'ENVIANDO' } });
    } catch (error) {
        if (error?.code !== 'P2002') throw error;
        const { count } = await prisma.insightAcao.updateMany({
            where: { ...reserva, status: 'ENVIANDO', criadoEm: { lt: new Date(Date.now() - RESERVA_AVISO_MS) } },
            data: { criadoEm: new Date() },
        });
        if (!count) return null;
    }

    let notificacao = null;
    try {
        notificacao = await enviar();
    } finally {
        if (notificacao) {
            await prisma.insightAcao.updateMany({ where: reserva, data: { status: 'ENVIADO', referenciaId: notificacao.id ?? null } });
        } else {
            await prisma.insightAcao.deleteMany({ where: { ...reserva, status: 'ENVIANDO' } });
        }
    }
    return notificacao;
};

/** Cria a notificação semanal, uma por semana. Devolve `null` se não havia o que resumir ou já foi enviada. */
const enviarResumoSemanal = async (usuarioId, { hoje = todayInTimezone() } = {}) => {
    const chave = `semanal:${segundaDaSemana(hoje)}`;
    return enviarUmaVez(usuarioId, chave, async () => {
        // mesma semana fechada (segunda a domingo) que a tela de revisão mostra
        const resumo = await montarResumoSemanal(usuarioId, { hoje: segundaDaSemana(hoje) });
        if (!resumo) return null;

        return notificationService.criarNotificacao(usuarioId, {
            tipo: 'INSIGHT_IA',
            titulo: 'Sua revisão semanal já está pronta!',
            mensagem: resumo.texto.slice(0, 500),
            linkAcao: '/weekly-review',
            metadados: { chave, periodo: 'semanal', geradoPor: 'regras', inicio: resumo.inicio, fim: resumo.fim },
        });
    });
};

module.exports = { montarResumoSemanal, enviarResumoSemanal, segundaDaSemana, somarDias, diaDaSemana, jaEnviado, enviarUmaVez };
