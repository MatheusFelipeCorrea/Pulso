const AppError = require('../utils/appError');
const reminderRepository = require('../repositories/reminderRepository');
const googleCalendarSync = require('./googleCalendarSyncService');
const { emitEvent, EVENT_QUEUES } = require('../messaging/events');
const { ACTIONS: CALENDAR_ACTIONS } = require('../messaging/consumers/calendarSyncConsumer');
const { mapLembrete } = require('../utils/reminderMapper');
const { normalizeCategoria } = require('../constants/reminderCategories');
const {
    formatDateOnly,
    parseVencimentoDate,
    startOfDayInTimezone,
    endOfDayInTimezone,
    monthRangeInTimezone,
} = require('../utils/dateTimezone');

const startOfDay = startOfDayInTimezone;
const endOfDay = endOfDayInTimezone;

const diasAteVencimento = (dataVencimento) => {
    const hoje = formatDateOnly(new Date());
    const vencimento = formatDateOnly(dataVencimento);
    const [hy, hm, hd] = hoje.split('-').map(Number);
    const [vy, vm, vd] = vencimento.split('-').map(Number);
    const hojeUtc = Date.UTC(hy, hm - 1, hd);
    const vencimentoUtc = Date.UTC(vy, vm - 1, vd);
    return Math.round((vencimentoUtc - hojeUtc) / (1000 * 60 * 60 * 24));
};

const camposAfetamSync = (body) =>
    body.titulo != null ||
    body.valor !== undefined ||
    body.dataVencimento != null ||
    body.horaLembrete != null ||
    body.antecedencia != null ||
    body.categoria != null;

const normalizarRecorrencia = (body, dataVencimento) => {
    if (!body.repetirMensal) {
        return { repetirMensal: false, diaRecorrencia: null };
    }
    const dia = body.diaRecorrencia ?? Number(formatDateOnly(dataVencimento).split('-')[2]);
    return { repetirMensal: true, diaRecorrencia: Math.min(Math.max(dia, 1), 28) };
};

const mapLembreteComContagem = (lembrete) => ({
    ...mapLembrete(lembrete),
    diasAteVencimento: diasAteVencimento(lembrete.dataVencimento),
});

const removerEventoGoogle = (usuarioId, googleEventId) =>
    emitEvent(EVENT_QUEUES.CALENDAR_SYNC, {
        action: CALENDAR_ACTIONS.REMOVE_EVENT,
        usuarioId,
        googleEventId,
    });

const aplicarSyncGoogle = async (usuarioId, lembrete, wantsSync) => {
    if (!wantsSync) {
        if (lembrete.googleEventId) {
            await removerEventoGoogle(usuarioId, lembrete.googleEventId);
        }
        return { googleEventId: null, sincronizado: false };
    }

    const conectado = await googleCalendarSync.estaConectado(usuarioId);
    if (!conectado) {
        throw new AppError('Conecte o Google Agenda para sincronizar lembretes.', 400);
    }

    const { googleEventId } = await googleCalendarSync.sincronizarLembrete(usuarioId, lembrete);
    return { googleEventId, sincronizado: true };
};

const listarLembretes = async (usuarioId, query = {}) => {
    let inicio;
    let fim;

    if (query.mes) {
        const [year, month] = query.mes.split('-').map(Number);
        // PULSO-TASK-193 (BUG-21): limites do mês no fuso do app, não no do servidor.
        // inicio = new Date(year, month - 1, 1);
        // fim = new Date(year, month, 0, 23, 59, 59, 999);
        ({ inicio, fim } = monthRangeInTimezone(year, month));
    }

    const items = await reminderRepository.listarPorUsuario(usuarioId, { inicio, fim });
    return items.map(mapLembreteComContagem);
};

const criarLembrete = async (usuarioId, body, { divisaoParticipanteIds } = {}) => {
    const dataVencimento = parseVencimentoDate(body.dataVencimento);
    const wantsSync = Boolean(body.sincronizarGoogle);

    const recorrencia = normalizarRecorrencia(body, dataVencimento);

    const lembrete = await reminderRepository.criar({
        usuarioId,
        titulo: body.titulo.trim(),
        valor: body.valor ?? null,
        dataVencimento,
        horaLembrete: body.horaLembrete ?? '10:00',
        antecedencia: body.antecedencia ?? 'UM_DIA',
        categoria: normalizeCategoria(body.categoria ?? 'OUTRO'),
        sincronizado: false,
        googleEventId: null,
        repetirCadaDias: body.repetirCadaDias ?? null,
        ...recorrencia,
        // Lembrete de cobrança (RF-120): vínculo criado na mesma escrita, sem lembrete órfão.
        ...(divisaoParticipanteIds?.length
            ? { divisaoParticipantes: { connect: divisaoParticipanteIds.map((id) => ({ id })) } }
            : {}),
    });

    if (!wantsSync) {
        return mapLembreteComContagem(lembrete);
    }

    try {
        const syncData = await aplicarSyncGoogle(usuarioId, lembrete, true);
        const atualizado = await reminderRepository.atualizar(lembrete.id, syncData);
        return mapLembreteComContagem(atualizado);
    } catch (error) {
        return mapLembreteComContagem({
            ...lembrete,
            sincronizado: false,
            googleEventId: null,
        });
    }
};

const atualizarLembrete = async (usuarioId, id, body) => {
    const existente = await reminderRepository.buscarPorId(id, usuarioId);
    if (!existente) throw new AppError('Lembrete não encontrado', 404);

    const data = {};
    if (body.titulo != null) data.titulo = body.titulo.trim();
    if (body.valor !== undefined) data.valor = body.valor;
    if (body.dataVencimento != null) data.dataVencimento = parseVencimentoDate(body.dataVencimento);
    if (body.horaLembrete != null) data.horaLembrete = body.horaLembrete;
    if (body.antecedencia != null) data.antecedencia = body.antecedencia;
    if (body.categoria != null) data.categoria = normalizeCategoria(body.categoria);
    if (body.pago !== undefined) data.pago = Boolean(body.pago);
    if (body.repetirCadaDias !== undefined) data.repetirCadaDias = body.repetirCadaDias; // PULSO-TASK-190
    if (body.repetirMensal !== undefined || body.diaRecorrencia !== undefined) {
        const baseDate = body.dataVencimento != null ? parseVencimentoDate(body.dataVencimento) : existente.dataVencimento;
        Object.assign(
            data,
            normalizarRecorrencia(
                {
                    repetirMensal: body.repetirMensal ?? existente.repetirMensal,
                    diaRecorrencia: body.diaRecorrencia ?? existente.diaRecorrencia,
                },
                baseDate
            )
        );
    }

    // PULSO-TASK-190 (BUG-10): marcar pago pelo PATCH segue a RN-099 (remove o evento
    // do Google e não re-sincroniza), igual a `POST /:id/pagar`.
    const marcandoPago = body.pago === true;
    // PULSO-TASK-237: pagar remove o evento e zera `sincronizado`/`googleEventId` (RN-099), então a
    // regra abaixo nunca re-sincronizava o lembrete reativado. Ao voltar para pendente sem
    // `sincronizarGoogle` explícito, ele volta para o Google se a conta estiver conectada.
    const reativando = body.pago === false && existente.pago === true;
    const reativandoComSyncAutomatico = reativando && body.sincronizarGoogle === undefined;

    // const wantsSync = marcandoPago
    //     ? false
    //     : body.sincronizarGoogle !== undefined
    //       ? Boolean(body.sincronizarGoogle)
    //       : Boolean(existente.sincronizado || existente.googleEventId);
    const wantsSync = marcandoPago
        ? false
        : body.sincronizarGoogle !== undefined
          ? Boolean(body.sincronizarGoogle)
          : reativandoComSyncAutomatico || Boolean(existente.sincronizado || existente.googleEventId);

    if (wantsSync && camposAfetamSync(body)) {
        data.sincronizado = false;
    }

    const parcial = await reminderRepository.atualizar(id, data);
    const merged = { ...existente, ...parcial };

    // PULSO-TASK-190 (BUG-10): com o Google desconectado a edição se comporta como a
    // criação (RN-097) — grava e responde com `sincronizado: false` em vez de `400`.
    if (wantsSync && !(await googleCalendarSync.estaConectado(usuarioId))) {
        const final = await reminderRepository.atualizar(id, { sincronizado: false });
        return mapLembreteComContagem({ ...merged, ...final, sincronizado: false });
    }

    try {
        const syncData = await aplicarSyncGoogle(usuarioId, merged, wantsSync);
        const final = await reminderRepository.atualizar(id, syncData);
        return mapLembreteComContagem(final);
    } catch (error) {
        if (wantsSync) {
            await reminderRepository.atualizar(id, { sincronizado: false });
        }
        // PULSO-TASK-237: na reativação a falha do Google não derruba a operação (como na criação).
        if (reativando) {
            return mapLembreteComContagem({ ...merged, sincronizado: false });
        }
        throw error;
    }
};

const removerLembrete = async (usuarioId, id) => {
    const existente = await reminderRepository.buscarPorId(id, usuarioId);
    if (!existente) throw new AppError('Lembrete não encontrado', 404);

    if (existente.googleEventId) {
        await removerEventoGoogle(usuarioId, existente.googleEventId);
    }

    await reminderRepository.deletar(id);
};

const listarProximosVencimentos = async (usuarioId, limite = 10) => {
    const items = await reminderRepository.listarProximos(usuarioId, { limite });
    return items.map(mapLembreteComContagem);
};

const marcarComoPago = async (usuarioId, id) => {
    const existente = await reminderRepository.buscarPorId(id, usuarioId);
    if (!existente) throw new AppError('Lembrete não encontrado', 404);

    if (existente.googleEventId) {
        await removerEventoGoogle(usuarioId, existente.googleEventId);
    }

    const atualizado = await reminderRepository.atualizar(id, {
        pago: true,
        googleEventId: null,
        sincronizado: false,
    });
    return mapLembreteComContagem(atualizado);
};

module.exports = {
    listarLembretes,
    criarLembrete,
    atualizarLembrete,
    removerLembrete,
    marcarComoPago,
    listarProximosVencimentos,
    startOfDay,
    endOfDay,
    diasAteVencimento,
};
