import {
  ArrowLeftRight,
  CalendarClock,
  Check,
  CircleX,
  Flame,
  HandCoins,
  PieChart,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Users,
} from 'lucide-react'
import { differenceInCalendarDays, format, formatDistanceToNowStrict } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/** Cada tipo de aviso: ícone, cor de módulo, título de reserva e o que dá pra fazer. */
const AVISOS = {
  RECEITA_REGISTRADA: { icone: TrendingUp, cor: 'verde', titulo: 'Dinheiro que entrou', acao: 'Ver transação' },
  DESPESA_REGISTRADA: { icone: TrendingDown, cor: 'rosa', titulo: 'Gasto anotado', acao: 'Ver transação' },
  TRANSFERENCIA_REGISTRADA: {
    icone: ArrowLeftRight,
    cor: 'azul',
    titulo: 'Transferência anotada',
    acao: 'Ver transação',
  },
  META_ATINGIDA: { icone: Target, cor: 'verde', titulo: 'Meta realizada', acao: 'Ver metas' },
  ALERTA_ORCAMENTO: { icone: PieChart, cor: 'laranja', titulo: 'Limite chegando', acao: 'Ver limite' },
  ORCAMENTO_ESTOURADO: { icone: TriangleAlert, cor: 'rosa', titulo: 'Passou do limite', acao: 'Resolver' },
  LEMBRETE_VENCIMENTO: { icone: CalendarClock, cor: 'azul', titulo: 'Tem coisa vencendo', acao: 'Ver no calendário' },
  STREAK: { icone: Flame, cor: 'laranja', titulo: 'Sua sequência', acao: 'Ver sequência' },
  CONQUISTA: { icone: Trophy, cor: 'roxo', titulo: 'Conquista nova', acao: 'Ver conquistas' },
  GRUPO_ATIVIDADE: { icone: Users, cor: 'ciano', titulo: 'Novidade no grupo', acao: 'Abrir grupo' },
  DIVIDA_COBRANCA: { icone: HandCoins, cor: 'indigo', titulo: 'Dívida', acao: 'Ver dívida' },
  INSIGHT_IA: { icone: Sparkles, cor: 'indigo', titulo: 'Insight novo', acao: 'Ver insight' },
  ACAO_CONCLUIDA: { icone: Check, cor: 'verde', titulo: 'Tudo certo', acao: 'Ver' },
  ERRO: { icone: CircleX, cor: 'rosa', titulo: 'Algo não deu certo', acao: 'Ver' },
}

export const NOTIFICATION_TYPES = Object.fromEntries(Object.keys(AVISOS).map((tipo) => [tipo, tipo]))

export const aparenciaDoAviso = (tipo) => AVISOS[tipo] ?? AVISOS.ACAO_CONCLUIDA

export function quandoFoi(data, hoje = new Date()) {
  const d = new Date(data)
  if (Number.isNaN(d.getTime())) return ''
  if (hoje - d < 60_000) return 'Agora'
  const dias = differenceInCalendarDays(hoje, d)
  if (dias < 1) return `Há ${formatDistanceToNowStrict(d, { locale: ptBR })}`
  if (dias === 1) return `Ontem, ${format(d, 'HH:mm')}`
  return format(d, "d 'de' MMMM", { locale: ptBR })
}

const PARTES = [
  ['Hoje', (dias) => dias <= 0],
  ['Ontem', (dias) => dias === 1],
  ['Últimos sete dias', (dias) => dias <= 7],
  ['Antes disso', () => true],
]

/** Separa os avisos por dia, sem parte vazia. */
export function separarPorDia(avisos = [], hoje = new Date()) {
  const partes = PARTES.map(([titulo]) => ({ titulo, itens: [] }))
  for (const aviso of avisos) {
    const dias = differenceInCalendarDays(hoje, new Date(aviso.timestamp))
    partes[PARTES.findIndex(([, cabe]) => cabe(dias))].itens.push(aviso)
  }
  return partes.filter((p) => p.itens.length)
}
