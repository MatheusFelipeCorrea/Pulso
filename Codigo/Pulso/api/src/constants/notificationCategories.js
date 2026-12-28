/** Categorias que a pessoa liga e desliga em Configurações (PULSO-FEAT-127). */
const CATEGORIAS = Object.freeze({
    orcamento: ['ALERTA_ORCAMENTO', 'ORCAMENTO_ESTOURADO'],
    lembretes: ['LEMBRETE_VENCIMENTO'],
    transacoes: ['RECEITA_REGISTRADA', 'DESPESA_REGISTRADA', 'TRANSFERENCIA_REGISTRADA'],
    metas: ['META_ATINGIDA'],
    dividas: ['DIVIDA_COBRANCA'],
    grupos: ['GRUPO_ATIVIDADE'],
    gamificacao: ['STREAK', 'CONQUISTA'],
    insights: ['INSIGHT_IA'],
});

const categoriaDoTipo = (tipo) =>
    Object.keys(CATEGORIAS).find((categoria) => CATEGORIAS[categoria].includes(tipo)) ?? null;

module.exports = { CATEGORIAS, categoriaDoTipo };
