import { CATEGORIAS, RARIDADES } from './achievementTheme.js'

/** Regras de exibição das conquistas na tela `/achievements` (PULSO-TASK-264/265). */

export const percentual = (progresso) => {
  if (!progresso?.alvo) return 0
  return Math.max(0, Math.min(100, (Number(progresso.atual) / Number(progresso.alvo)) * 100))
}

const porDataDesc = (a, b) => String(b.desbloqueadaEm).localeCompare(String(a.desbloqueadaEm))
const porProgressoDesc = (a, b) => percentual(b.progresso) - percentual(a.progresso) || a.ordem - b.ordem

export const desbloqueadasRecentes = (catalogo = []) => catalogo.filter((c) => c.desbloqueada).sort(porDataDesc)

/** As bloqueadas mais perto de sair, com maior progresso primeiro. */
export const proximasConquistas = (catalogo = []) => catalogo.filter((c) => !c.desbloqueada).sort(porProgressoDesc)

/** Mini badges do resumo: recentes primeiro, completando com as bloqueadas mais próximas. */
export const miniaturasDoResumo = (catalogo = [], quantidade = 12) =>
  [...desbloqueadasRecentes(catalogo), ...proximasConquistas(catalogo)].slice(0, quantidade)

export const STATUS_FILTRO = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'DESBLOQUEADAS', rotulo: 'Desbloqueadas' },
  { valor: 'BLOQUEADAS', rotulo: 'Bloqueadas' },
]

const semAcento = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/** Filtros do painel "Ver todas": status, categoria, raridade e busca por nome/descrição. */
export const filtrarConquistas = (
  catalogo = [],
  { status = 'TODAS', categoria = 'TODAS', raridade = 'TODAS', busca = '' } = {}
) => {
  const termo = semAcento(busca).trim()
  return catalogo.filter((c) => {
    if (status === 'DESBLOQUEADAS' && !c.desbloqueada) return false
    if (status === 'BLOQUEADAS' && c.desbloqueada) return false
    if (categoria !== 'TODAS' && c.categoria !== categoria) return false
    if (raridade !== 'TODAS' && c.raridade !== raridade) return false
    if (termo && !semAcento(`${c.nome} ${c.descricao}`).includes(termo)) return false
    return true
  })
}

/** Agrupa na ordem das categorias do catálogo; categorias sem itens somem. */
export const agruparPorCategoria = (lista = []) =>
  Object.keys(CATEGORIAS)
    .map((categoria) => ({
      categoria,
      rotulo: CATEGORIAS[categoria].label,
      itens: lista.filter((c) => c.categoria === categoria).sort((a, b) => a.ordem - b.ordem),
    }))
    .filter((grupo) => grupo.itens.length)

/** "Metas 3/8" por categoria, sobre o catálogo inteiro (não sobre o filtro). */
export const contadoresPorCategoria = (catalogo = []) =>
  Object.keys(CATEGORIAS).map((categoria) => {
    const itens = catalogo.filter((c) => c.categoria === categoria)
    return {
      categoria,
      rotulo: CATEGORIAS[categoria].label,
      total: itens.length,
      desbloqueadas: itens.filter((c) => c.desbloqueada).length,
    }
  })

export const RARIDADES_FILTRO = Object.entries(RARIDADES).map(([valor, { label }]) => ({ valor, rotulo: label }))

const formatadorData = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export const formatarData = (iso) => (iso ? formatadorData.format(new Date(iso)) : '')

/** Frase curta do que falta (ou de quando foi desbloqueada) para o cartão da conquista. */
export const subtituloDaConquista = (conquista) => {
  if (conquista.desbloqueada) return `Desbloqueada em ${formatarData(conquista.desbloqueadaEm)}`
  const { progresso } = conquista
  if (progresso?.alvo) return `${Number(progresso.atual)} de ${Number(progresso.alvo)}`
  return 'Bloqueada'
}

const formatadorDataHora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

/** Ex.: 24/12 às 14:30 (horário de Brasília). */
export const formatarDataHora = (iso) => (iso ? formatadorDataHora.format(new Date(iso)).replace(',', ' às') : '')

const DIAS_DA_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

/** Hoje no fuso de São Paulo, como `AAAA-MM-DD`. */
export const hojeEmSaoPaulo = (agora = new Date()) =>
  agora.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })

/** XP somado por dia nos últimos `dias` dias (o último é `hoje`): `[{ dia, rotulo, xp }]`. */
export const xpPorDia = (eventos, { dias = 7, hoje = hojeEmSaoPaulo() } = {}) => {
  const [a, m, d] = hoje.split('-').map(Number)
  const lista = Array.from({ length: dias }, (_, i) => {
    const data = new Date(Date.UTC(a, m - 1, d - (dias - 1 - i)))
    return { dia: data.toISOString().slice(0, 10), rotulo: DIAS_DA_SEMANA[data.getUTCDay()], xp: 0 }
  })
  const porDia = new Map(lista.map((item) => [item.dia, item]))
  for (const evento of eventos ?? []) {
    const item = porDia.get(evento.dia)
    if (item) item.xp += evento.xp
  }
  return lista
}

/**
 * Grade do calendário de atividade: semanas (domingo → sábado) cobrindo os últimos `atividade.dias` dias
 * até hoje; fora da janela vira `null`. Devolve `{ semanas, ativos, dias }`.
 * Os dias da sequência atual (`streak`) contam como ativos mesmo sem registro em `ativos` (histórico anterior à tabela).
 */
export const calendarioDeAtividade = (atividade, hoje = hojeEmSaoPaulo(), streak = null) => {
  const dias = atividade?.dias ?? 35
  const acesos = new Set(atividade?.ativos ?? [])
  const [a, m, d] = hoje.split('-').map(Number)
  if (streak?.atual > 0 && (streak.ativoHoje || streak.emRisco)) {
    const fim = streak.ativoHoje ? 0 : 1
    for (let i = 0; i < streak.atual; i += 1) {
      acesos.add(new Date(Date.UTC(a, m - 1, d - fim - i)).toISOString().slice(0, 10))
    }
  }
  const celulas = Array.from({ length: dias }, (_, i) => {
    const data = new Date(Date.UTC(a, m - 1, d - (dias - 1 - i)))
    const dia = data.toISOString().slice(0, 10)
    return {
      dia,
      rotulo: `${dia.slice(8, 10)}/${dia.slice(5, 7)}`,
      ativo: acesos.has(dia),
      hoje: dia === hoje,
      semana: data.getUTCDay(),
    }
  })
  const grade = [...Array(celulas[0].semana).fill(null), ...celulas]
  while (grade.length % 7) grade.push(null)
  const semanas = []
  for (let i = 0; i < grade.length; i += 7) semanas.push(grade.slice(i, i + 7))
  return { semanas, ativos: celulas.filter((c) => c.ativo).length, dias }
}
/** Números do card de nível: XP da semana, % de conquistas, recorde do streak e progresso do desafio. */
export const estatisticasDoNivel = (resumo, historico) => {
  if (!resumo?.xp) return []
  const { desbloqueadas = 0, total = 0 } = resumo.conquistas ?? {}
  const recorde = resumo.streak?.recorde ?? 0
  return [
    { rotulo: 'XP na semana', valor: historico ? `+${historico.totalXp}` : '—' },
    { rotulo: 'Conquistas', valor: `${total ? Math.round((desbloqueadas / total) * 100) : 0}%` },
    { rotulo: 'Recorde', valor: `${recorde} ${recorde === 1 ? 'dia' : 'dias'}` },
    { rotulo: 'Desafio do mês', valor: resumo.desafio ? `${Math.round(Number(resumo.desafio.progresso) || 0)}%` : '—' },
  ]
}
