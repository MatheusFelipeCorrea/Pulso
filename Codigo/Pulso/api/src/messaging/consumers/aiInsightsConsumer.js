const logger = require('../../utils/logger');
const notificationService = require('../../services/notificationService');
const { gerarESalvar } = require('../../services/insights/insightPanelService');
const { enviarResumoSemanal, enviarUmaVez } = require('../../services/insights/insightWeeklyService');

const NOMES_MESES = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
];

const nomeDoMes = (mes) => `${NOMES_MESES[Number(mes.slice(5, 7)) - 1]} de ${mes.slice(0, 4)}`;

/** Gera o painel do mês fechado e avisa o usuário (RN-125). Idempotente por usuário e mês. */
const processarMensal = async ({ usuarioId, mes }) => {
    const chave = `mensal:${mes}`;
    return enviarUmaVez(usuarioId, chave, async () => {
        const registro = await gerarESalvar(usuarioId, mes);
        const painel = registro.payload;
        if (painel.semDados) return null;

        return notificationService.criarNotificacao(usuarioId, {
            tipo: 'INSIGHT_IA',
            titulo: `Seus insights de ${nomeDoMes(mes)} estão prontos`,
            mensagem: `Score ${painel.score.score}/100 (${painel.score.label}). ${painel.resumo.texto}`.slice(0, 280),
            linkAcao: `/insights?mes=${mes}`,
            metadados: { chave, periodo: 'mensal', mesReferencia: mes, geradoPor: registro.geradoPor },
        });
    });
};

/** Consumidor da fila `event.ai-insights`: `{ usuarioId, tipo: 'MENSAL' | 'SEMANAL', mes?, hoje? }`. */
const handleAiInsightsEvent = async (payload) => {
    const { usuarioId, tipo } = payload ?? {};
    if (!usuarioId) return null;

    if (tipo === 'MENSAL' && payload.mes) return processarMensal({ usuarioId, mes: payload.mes });
    if (tipo === 'SEMANAL') return enviarResumoSemanal(usuarioId, payload.hoje ? { hoje: payload.hoje } : {});

    logger.warn(`Evento de insights ignorado (tipo desconhecido): ${tipo}`);
    return null;
};

module.exports = { handleAiInsightsEvent, processarMensal, nomeDoMes };
