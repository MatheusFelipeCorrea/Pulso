const notificationService = require('./notificationService');
// const gamificationService = require('./gamificationService'); // PULSO-TASK-258: só usava processarAposCriarMeta
const gamificacaoEventos = require('./gamification/eventosService');
const AppError = require('../utils/appError');
const metaRepository = require('../repositories/metaRepository');
const transactionRepository = require('../repositories/transactionRepository');
const { mapMeta } = require('../utils/metaMapper');
const {
    roundMoney,
    inferirTipoMeta,
    calcProgressoMeta,
    calcValorMensalSugerido,
    calcSugestaoReservaEmergencia,
    MESES_RESERVA_EMERGENCIA_PADRAO,
    podeReceberAporte,
    metaEstaVencida,
} = require('../utils/metaBalanceUtils');
const {
    formatDateOnly,
    parseVencimentoDate,
    todayInTimezone,
    monthRangeInTimezone,
} = require('../utils/dateTimezone');

const parseDate = (input) => {
    if (input instanceof Date) return input;
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
        return parseVencimentoDate(input);
    }
    const parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) {
        throw new AppError('Data inválida', 400);
    }
    return parsed;
};

const validarPrazoFuturo = (prazo) => {
    const parsed = parseDate(prazo);
    const hoje = todayInTimezone();
    const prazoOnly = formatDateOnly(parsed);

    if (prazoOnly <= hoje) {
        throw new AppError('Prazo da meta deve ser uma data futura', 400);
    }

    return parsed;
};

const validarDataAporte = (data) => {
    const parsed = parseDate(data);
    const hoje = todayInTimezone();
    const dataOnly = formatDateOnly(parsed);

    if (dataOnly > hoje) {
        throw new AppError('Data do aporte não pode ser futura', 400);
    }

    return parsed;
};

const buscarMetaComAportes = async (metaId, usuarioId) => {
    const meta = await metaRepository.buscarPorId(metaId, usuarioId, { comAportes: true });
    if (!meta) {
        throw new AppError('Meta não encontrada', 404);
    }
    return meta;
};

const _sincronizarConclusao = async (meta) => {
    const { valorRestante } = calcProgressoMeta(meta);

    if (valorRestante <= 0 && meta.status !== 'CONCLUIDA') {
        const atualizada = await metaRepository.atualizar(meta.id, meta.usuarioId, {
            status: 'CONCLUIDA',
            concluidaEm: new Date(),
        });
        return { ...atualizada, aportes: meta.aportes };
    }

    return meta;
};

const montarResumo = (metas) => {
    const ativas = metas.filter((m) => m.status === 'ATIVA' || m.status === 'PAUSADA');
    let totalEmMetas = 0;
    let totalAcumulado = 0;
    let somaPercentual = 0;

    for (const meta of ativas) {
        const progresso = calcProgressoMeta(meta);
        totalEmMetas += progresso.valorAlvo;
        totalAcumulado += progresso.valorAtual;
        somaPercentual += progresso.percentual;
    }

    const metasAtivas = metas.filter((m) => m.status === 'ATIVA').length;
    const progressoMedio = ativas.length > 0 ? somaPercentual / ativas.length : 0;

    let sugestaoMensal = 0;
    for (const meta of metas.filter((m) => m.status === 'ATIVA')) {
        sugestaoMensal += calcValorMensalSugerido(meta);
    }

    const categorias = {
        curtoPrazo: { quantidade: 0, total: 0 },
        longoPrazo: { quantidade: 0, total: 0 },
        concluidas: { quantidade: 0, total: 0 },
        pausadas: { quantidade: 0, total: 0 },
    };

    for (const meta of metas) {
        const progresso = calcProgressoMeta(meta);
        if (meta.status === 'CONCLUIDA') {
            categorias.concluidas.quantidade += 1;
            categorias.concluidas.total += progresso.valorAlvo;
        } else if (meta.status === 'PAUSADA') {
            categorias.pausadas.quantidade += 1;
            categorias.pausadas.total += progresso.valorAlvo;
        } else if (meta.tipo === 'CURTO_PRAZO') {
            categorias.curtoPrazo.quantidade += 1;
            categorias.curtoPrazo.total += progresso.valorAlvo;
        } else if (meta.tipo === 'LONGO_PRAZO') {
            categorias.longoPrazo.quantidade += 1;
            categorias.longoPrazo.total += progresso.valorAlvo;
        }
    }

    return {
        totalEmMetas: totalEmMetas.toFixed(2),
        totalAcumulado: totalAcumulado.toFixed(2),
        progressoMedio: progressoMedio.toFixed(1),
        metasAtivas,
        sugestaoMensal: roundMoney(sugestaoMensal).toFixed(2),
        categorias,
    };
};

const listarMetas = async (usuarioId, filtros) => {
    const pagina = Number(filtros.pagina) || 1;
    // BUG-16a (PULSO-TASK-200): mesmo teto do repositório, para X-Total-Pages bater com a página real.
    const limite = Math.min(Number(filtros.limite) || 10, 100);

    const { metas, total } = await metaRepository.listarPorUsuario(usuarioId, filtros, {
        pagina,
        limite,
    });

    const paginas = Math.max(1, Math.ceil(total / limite));

    return {
        metas: metas.map(mapMeta),
        total,
        paginas,
        pagina,
    };
};

const calcularResumo = async (usuarioId) => {
    const [metas, contadores, aportes, conclusoes] = await Promise.all([
        metaRepository.listarTodasComAportes(usuarioId),
        metaRepository.contarPorStatus(usuarioId),
        metaRepository.listarAtividadeRecente(usuarioId, 15),
        metaRepository.listarConclusoesRecentes(usuarioId, 15),
    ]);

    const atividadeRecente = [
        ...aportes.map((item) => ({
            id: `aporte-${item.id}`,
            metaId: item.meta.id,
            metaNome: item.meta.nome,
            valor: Number(item.valor).toFixed(2),
            data: item.data.toISOString(),
            tipo: 'aporte',
        })),
        ...conclusoes.map((meta) => ({
            id: `conclusao-${meta.id}`,
            metaId: meta.id,
            metaNome: meta.nome,
            valor: Number(meta.valorAlvo).toFixed(2),
            data: meta.concluidaEm.toISOString(),
            tipo: 'meta_concluida',
        })),
    ]
        .sort((a, b) => new Date(b.data) - new Date(a.data))
        .slice(0, 15);

    return {
        ...montarResumo(metas),
        contadores,
        atividadeRecente,
    };
};

const MESES_HISTORICO_GASTO_MEDIO = 3;

const sugerirReservaEmergencia = async (usuarioId, { meses = MESES_RESERVA_EMERGENCIA_PADRAO } = {}) => {
    // PULSO-TASK-193 (BUG-21): janela dos últimos meses fechados no fuso do app.
    // const hoje = new Date();
    // const inicioMesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    // const dataInicio = new Date(
    //     inicioMesAtual.getFullYear(),
    //     inicioMesAtual.getMonth() - MESES_HISTORICO_GASTO_MEDIO,
    //     1
    // );
    // const dataFim = new Date(inicioMesAtual.getFullYear(), inicioMesAtual.getMonth(), 0, 23, 59, 59, 999);
    const [ano, mes] = todayInTimezone().split('-').map(Number);
    const { inicio: dataInicio } = monthRangeInTimezone(ano, mes - MESES_HISTORICO_GASTO_MEDIO);
    const { fim: dataFim } = monthRangeInTimezone(ano, mes - 1);

    const agregados = await transactionRepository.calcularAgregados(usuarioId, {
        dataInicio,
        dataFim,
        tipo: 'DESPESA',
    });

    const totalDespesas = agregados.reduce((acc, item) => acc + Number(item._sum.valor ?? 0), 0);
    const mediaGastoMensal = roundMoney(totalDespesas / MESES_HISTORICO_GASTO_MEDIO);
    const valorSugerido = calcSugestaoReservaEmergencia(mediaGastoMensal, meses);

    return {
        mediaGastoMensal: mediaGastoMensal.toFixed(2),
        meses: Math.max(1, Number(meses) || MESES_RESERVA_EMERGENCIA_PADRAO),
        valorSugerido: valorSugerido.toFixed(2),
        mesesHistoricoAnalisado: MESES_HISTORICO_GASTO_MEDIO,
    };
};

const criarMeta = async (usuarioId, dados) => {
    const prazo = validarPrazoFuturo(dados.prazo);
    const tipo = dados.tipo ?? inferirTipoMeta(prazo);

    const meta = await metaRepository.criar({
        usuarioId,
        nome: dados.nome.trim(),
        valorAlvo: dados.valorAlvo,
        prazo,
        tipo,
        descricao: dados.descricao?.trim() || null,
        prioridade: dados.prioridade ?? null,
    });

    // await gamificationService.processarAposCriarMeta(usuarioId); // PULSO-TASK-258: conquistas pelo avaliador
    await gamificacaoEventos.aposEvento(usuarioId, 'META');

    return mapMeta({ ...meta, aportes: [] });
};

const editarMeta = async (usuarioId, metaId, dados) => {
    const meta = await buscarMetaComAportes(metaId, usuarioId);

    if (meta.status === 'CANCELADA') {
        throw new AppError('Meta cancelada não pode ser editada. Crie uma nova meta', 400);
    }

    // BUG-14 (PULSO-TASK-198): meta concluída só aceita reenviar o próprio status; qualquer
    // outro campo (nome, prazo, valorAlvo...) é recusado. A correção de valor é feita pelos aportes.
    if (meta.status === 'CONCLUIDA') {
        const outrosCampos = Object.keys(dados).filter(
            (campo) => campo !== 'status' && dados[campo] !== undefined
        );
        if (dados.status !== 'CONCLUIDA' || outrosCampos.length > 0) {
            throw new AppError('Meta concluída não pode ser alterada', 400);
        }
        return mapMeta(meta);
    }
    // Regra anterior (deixava passar outros campos junto com status: 'CONCLUIDA'):
    // if (meta.status === 'CONCLUIDA' && dados.status !== 'CONCLUIDA') {
    //     throw new AppError('Meta concluída não pode ser alterada', 400);
    // }

    const payload = {};

    if (dados.nome !== undefined) payload.nome = dados.nome.trim();
    if (dados.descricao !== undefined) payload.descricao = dados.descricao?.trim() || null;
    if (dados.prioridade !== undefined) payload.prioridade = dados.prioridade;
    if (dados.tipo !== undefined) payload.tipo = dados.tipo;

    if (dados.valorAlvo !== undefined) {
        const valorAtual = roundMoney(meta.valorAtual);
        if (roundMoney(dados.valorAlvo) < valorAtual) {
            throw new AppError('Valor alvo não pode ser menor que o valor já acumulado', 400);
        }
        payload.valorAlvo = dados.valorAlvo;
    }

    if (dados.prazo !== undefined) {
        payload.prazo = validarPrazoFuturo(dados.prazo);
        if (dados.tipo === undefined) {
            payload.tipo = inferirTipoMeta(payload.prazo);
        }
    }

    if (dados.status !== undefined) {
        if (dados.status === 'CANCELADA' && meta.status !== 'CANCELADA') {
            throw new AppError('Use a exclusão para remover metas. Metas canceladas não podem ser reativadas', 400);
        }
        if (dados.status === 'PAUSADA' && meta.status !== 'ATIVA') {
            throw new AppError('Somente metas ativas podem ser pausadas', 400);
        }
        if (dados.status === 'ATIVA' && meta.status !== 'PAUSADA') {
            throw new AppError('Somente metas pausadas podem ser retomadas', 400);
        }
        if (dados.status === 'CONCLUIDA' && calcProgressoMeta(meta).valorRestante > 0) {
            throw new AppError('Meta só pode ser concluída quando o valor alvo for atingido', 400);
        }
        payload.status = dados.status;
        if (dados.status === 'CONCLUIDA') {
            payload.concluidaEm = new Date();
        }
        if (dados.status === 'ATIVA') {
            payload.concluidaEm = null;
        }
    }

    const atualizada = await metaRepository.atualizar(metaId, usuarioId, payload);
    if (payload.status === 'CONCLUIDA') {
        await gamificacaoEventos.aposMetaConcluida(usuarioId, atualizada);
    }
    return mapMeta({ ...atualizada, aportes: meta.aportes });
};

const registrarAporte = async (usuarioId, metaId, dados) => {
    const meta = await buscarMetaComAportes(metaId, usuarioId);

    if (!podeReceberAporte(meta)) {
        if (meta.status === 'PAUSADA') {
            throw new AppError('Meta pausada não recebe aportes', 400);
        }
        if (meta.status === 'CONCLUIDA') {
            throw new AppError('Meta concluída não recebe mais aportes', 400);
        }
        throw new AppError('Meta não está ativa', 400);
    }

    const valorAporte = roundMoney(dados.valor);
    const { valorRestante } = calcProgressoMeta(meta);

    if (valorAporte > valorRestante) {
        throw new AppError('Valor do aporte não pode ultrapassar o que falta para atingir a meta', 400);
    }

    // BUG-15a (PULSO-TASK-199): aporte + valorAtual (pela soma) + conclusão numa única transação,
    // com a linha da meta travada — aportes simultâneos não passam do alvo (RN-062).
    const resultado = await metaRepository.registrarAporteComSoma(
        metaId,
        usuarioId,
        { valor: valorAporte, data: validarDataAporte(dados.data) },
        {
            onExcedeAlvo: () =>
                new AppError('Valor do aporte não pode ultrapassar o que falta para atingir a meta', 400),
        }
    );
    if (!resultado) {
        throw new AppError('Meta não encontrada', 404);
    }

    const { aporte } = resultado;
    const aportes = [aporte, ...meta.aportes];
    const metaAtualizada = { ...resultado.meta, aportes };

    // Fluxo anterior (escritas separadas, valorAtual pela leitura anterior):
    // const aporte = await metaRepository.criarAporte({ metaId, valor: valorAporte, data: validarDataAporte(dados.data) });
    // const novoValorAtual = roundMoney(Number(meta.valorAtual) + valorAporte);
    // let metaAtualizada = await metaRepository.atualizar(metaId, usuarioId, { valorAtual: novoValorAtual });
    // const antesConclusao = metaAtualizada.status;
    // metaAtualizada = await sincronizarConclusao({ ...metaAtualizada, aportes });

    if (meta.status !== 'CONCLUIDA' && metaAtualizada.status === 'CONCLUIDA') {
        await notificationService.criarNotificacao(usuarioId, {
            tipo: 'META_ATINGIDA',
            titulo: 'Meta atingida',
            mensagem: `Meta "${metaAtualizada.nome}" concluída!`,
            linkAcao: '/goals',
            metadados: { metaId: metaAtualizada.id, escopo: 'PESSOAL' },
        });
        await gamificacaoEventos.aposMetaConcluida(usuarioId, metaAtualizada);
    }
    await gamificacaoEventos.aposEvento(usuarioId, 'APORTE');

    return {
        meta: mapMeta(metaAtualizada),
        aporte: {
            id: aporte.id,
            valor: Number(aporte.valor).toFixed(2),
            data: aporte.data.toISOString(),
            criadoEm: aporte.criadoEm.toISOString(),
        },
    };
};

const excluirAporte = async (usuarioId, metaId, aporteId) => {
    const meta = await buscarMetaComAportes(metaId, usuarioId);
    const aporte = await metaRepository.buscarAporte(aporteId, metaId, usuarioId);

    if (!aporte) {
        throw new AppError('Aporte não encontrado', 404);
    }

    // PULSO-TASK-236: exclusão do aporte e atualização do valorAtual eram escritas separadas;
    // uma falha entre elas deixava a meta com valor desalinhado dos aportes.
    // await metaRepository.excluirAporte(aporteId);

    const aportes = meta.aportes.filter((item) => item.id !== aporteId);

    // O valor é debitado com `decrement`, que trava a linha: o total lido fora da transação
    // ficava errado quando outro aporte entrava ou saía ao mesmo tempo.
    const metaAtualizada = await metaRepository.emTransacao(async (tx) => {
        await metaRepository.excluirAporte(aporteId, tx);
        const debitada = await metaRepository.atualizar(
            metaId,
            usuarioId,
            { valorAtual: { decrement: aporte.valor } },
            tx
        );
        const valorAtual = Math.max(0, roundMoney(Number(debitada.valorAtual)));
        const { valorRestante } = calcProgressoMeta({ ...meta, valorAtual });
        const aindaConcluida = valorRestante <= 0;
        return metaRepository.atualizar(
            metaId,
            usuarioId,
            {
                valorAtual,
                status: aindaConcluida ? 'CONCLUIDA' : meta.status === 'CONCLUIDA' ? 'ATIVA' : meta.status,
                concluidaEm: aindaConcluida ? meta.concluidaEm : null,
            },
            tx
        );
    });

    return mapMeta({ ...metaAtualizada, aportes });
};

const excluirMeta = async (usuarioId, metaId) => {
    const meta = await metaRepository.buscarPorId(metaId, usuarioId);
    if (!meta) {
        throw new AppError('Meta não encontrada', 404);
    }

    await metaRepository.excluir(metaId, usuarioId);
};

module.exports = {
    listarMetas,
    calcularResumo,
    sugerirReservaEmergencia,
    criarMeta,
    editarMeta,
    registrarAporte,
    excluirAporte,
    excluirMeta,
    metaEstaVencida,
};
