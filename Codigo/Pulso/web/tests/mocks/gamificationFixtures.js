// Dados de apoio dos testes da tela de gamificação (PULSO-FEAT-107).
export const conquista = (extra = {}) => ({
  codigo: 'PRIMEIRA_TRANSACAO',
  nome: 'Primeiro registro',
  descricao: 'Registre sua primeira transação.',
  categoria: 'PRIMEIROS_PASSOS',
  raridade: 'COMUM',
  icone: 'Award',
  recompensaXp: 10,
  ordem: 1,
  desbloqueada: true,
  desbloqueadaEm: '2026-12-20T15:00:00.000Z',
  progresso: null,
  ...extra,
})

export const CATALOGO = [
  conquista(),
  conquista({
    codigo: 'SEQUENCIA_7',
    nome: 'Semana firme',
    descricao: 'Mantenha 7 dias de sequência.',
    categoria: 'CONSTANCIA',
    raridade: 'RARA',
    recompensaXp: 40,
    ordem: 2,
    desbloqueada: false,
    desbloqueadaEm: null,
    progresso: { atual: 3, alvo: 7 },
  }),
  conquista({
    codigo: 'META_1',
    nome: 'Meta batida',
    descricao: 'Conclua uma meta.',
    categoria: 'METAS',
    raridade: 'EPICA',
    recompensaXp: 80,
    ordem: 3,
    desbloqueada: false,
    desbloqueadaEm: null,
    progresso: { atual: 0, alvo: 1 },
  }),
  conquista({
    codigo: 'META_2',
    nome: 'Meta em dobro',
    descricao: 'Conclua duas metas.',
    categoria: 'METAS',
    raridade: 'RARA',
    recompensaXp: 60,
    ordem: 4,
    desbloqueada: true,
    desbloqueadaEm: '2026-12-22T12:00:00.000Z',
  }),
]

export const RESUMO = {
  ativa: true,
  streak: { atual: 5, recorde: 9, ativoHoje: true, emRisco: false },
  xp: {
    total: 120,
    elo: {
      tier: 'BRONZE',
      divisao: 'II',
      rotulo: 'Bronze II',
      inicio: 100,
      proximo: { rotulo: 'Bronze I', xp: 200 },
      progresso: 20,
    },
  },
  conquistas: { desbloqueadas: 2, total: 4, recentes: [] },
  desafio: {
    id: 'd1',
    mes: 12,
    ano: 2026,
    modelo: 'DIAS_ATIVOS',
    titulo: 'Use o Pulso em 15 dias',
    descricao: 'Registre algo em 15 dias diferentes.',
    dificuldade: 'FACIL',
    recompensaXp: 100,
    unidade: 'DIAS',
    fechamento: false,
    alvo: 15,
    atual: 6,
    progresso: 40,
    status: 'ATIVO',
    situacao: 'NO_CAMINHO',
    diasRestantes: 7,
    concluidoEm: null,
  },
  quizHoje: { status: 'PENDENTE', total: 7, respondidas: 0, acertos: 0, xpGanho: 0, xpMaximo: 70 },
  dica: { codigo: 'T1', tema: 'ORCAMENTO', temaLabel: 'Orçamento', texto: 'Separe 50% para necessidades.' },
  atividade: { dias: 35, ativos: ['2026-12-20', '2026-12-23', '2026-12-24'] },
}

const elo = (tier, divisao) => ({ tier, divisao, rotulo: `${tier} ${divisao}`, inicio: 0, proximo: null, progresso: 0 })

export const RANKING = {
  ativa: true,
  periodo: 'semana',
  participantes: 128,
  topo: [
    { posicao: 1, nome: 'Ana S.', xp: 310, elo: elo('OURO', 'II'), voce: false },
    { posicao: 2, nome: 'Bruno L.', xp: 240, elo: elo('PRATA', 'I'), voce: false },
    { posicao: 3, nome: 'Matheus C.', xp: 180, elo: elo('BRONZE', 'II'), voce: true },
  ],
  voce: { posicao: 3, xp: 180, elo: elo('BRONZE', 'II'), noTopo: true },
}

export const HISTORICO = {
  dias: 7,
  totalXp: 25,
  eventos: [
    {
      id: 'e1',
      origem: 'QUIZ_ACERTO',
      descricao: 'Acerto no quiz',
      xp: 5,
      dia: '2026-12-24',
      criadoEm: '2026-12-24T14:30:00.000Z',
    },
    {
      id: 'e2',
      origem: 'CONQUISTA',
      descricao: 'Conquista: Primeiro registro',
      xp: 20,
      dia: '2026-12-23',
      criadoEm: '2026-12-23T12:00:00.000Z',
    },
  ],
}
