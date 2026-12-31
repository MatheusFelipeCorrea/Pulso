import { periodoAtual } from './transactionRecurrence.js'

export const REPORT_PERIODOS = [
  { value: 'mes', label: 'Mês', descricao: 'Mês específico', meses: 1 },
  { value: '3m', label: '3 meses', descricao: 'Últimos 3 meses', meses: 3 },
  { value: '6m', label: '6 meses', descricao: 'Últimos 6 meses', meses: 6 },
  { value: '12m', label: '12 meses', descricao: 'Últimos 12 meses', meses: 12 },
  { value: 'ano', label: 'Ano', descricao: 'Ano inteiro', meses: 12 },
]

export const MESES_LONGOS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

const PERIODOS_VALIDOS = new Set(REPORT_PERIODOS.map((p) => p.value))
const MES_RE = /^\d{4}-(0[1-9]|1[0-2])$/
const ANO_RE = /^\d{4}$/

export const RECURSO_RELATORIO = {
  DINHEIRO: { label: 'Dinheiro', colorVar: '--ds-color-primary' },
  VA: { label: 'Vale-Alimentação', colorVar: '--ds-resource-va' },
  VR: { label: 'Vale-Refeição', colorVar: '--ds-resource-vr' },
  VT: { label: 'Vale-Transporte', colorVar: '--ds-resource-vt' },
  POUPANCA: { label: 'Poupança', colorVar: '--ds-resource-poupanca' },
}

const MESES_CURTOS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export function anoAtual() {
  return periodoAtual().slice(0, 4)
}

/** Filtro do relatório a partir da URL; valores ausentes ou inválidos caem no mês atual. */
export function filtroFromSearchParams(searchParams) {
  const periodo = searchParams.get('periodo')
  const mes = searchParams.get('mes')
  const ano = searchParams.get('ano')
  const tipo = PERIODOS_VALIDOS.has(periodo) ? periodo : 'mes'
  return {
    periodo: tipo,
    mes: mes && MES_RE.test(mes) ? mes : periodoAtual(),
    ano: ano && ANO_RE.test(ano) ? ano : anoAtual(),
  }
}

/** Parâmetros enviados à API (e gravados na URL) para o filtro. */
export function filtroParaParams({ periodo, mes, ano }) {
  return periodo === 'ano' ? { periodo, ano } : { periodo, mes }
}

export function somarMeses(mes, n) {
  const [ano, m] = mes.split('-').map(Number)
  const total = ano * 12 + (m - 1) + n
  const indiceMes = ((total % 12) + 12) % 12
  return `${Math.floor(total / 12)}-${String(indiceMes + 1).padStart(2, '0')}`
}

/** Rótulo do período escolhido, calculado no cliente (aparece antes da resposta da API). */
export function rotuloFiltro({ periodo, mes, ano }) {
  if (periodo === 'ano') return ano
  const [a, m] = mes.split('-').map(Number)
  if (periodo === 'mes') return `${MESES_LONGOS[m - 1]} ${a}`
  const quantidade = REPORT_PERIODOS.find((p) => p.value === periodo)?.meses ?? 1
  const inicio = somarMeses(mes, -(quantidade - 1))
  const [ai, mi] = inicio.split('-').map(Number)
  const nomeInicio = MESES_CURTOS[mi - 1]
  return ai === a ? `${nomeInicio} – ${MESES_CURTOS[m - 1]} ${a}` : `${nomeInicio} ${ai} – ${MESES_CURTOS[m - 1]} ${a}`
}

/** "Jul" ou "Jul/25" quando a série atravessa anos. */
export function formatMesEixo(mes, comAno = false) {
  const [ano, m] = mes.split('-').map(Number)
  const nome = MESES_CURTOS[m - 1]
  return comAno ? `${nome}/${String(ano).slice(2)}` : nome
}

export function serieAtravessaAnos(serie = []) {
  return new Set(serie.map((item) => item.mes.slice(0, 4))).size > 1
}

/** "05/12" a partir de "2026-12-05". */
export function formatDiaMes(data) {
  if (!data) return '—'
  const [, m, d] = data.split('-')
  return `${d}/${m}`
}

export function formatPercentual(valor, { sinal = false } = {}) {
  if (valor == null) return '—'
  const n = Number(valor)
  if (!Number.isFinite(n)) return '—'
  const texto = `${Math.abs(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`
  if (!sinal || n === 0) return texto
  return `${n > 0 ? '+' : '−'}${texto}`
}

/** Eixo Y curto: R$ 1,5k, R$ 800, −R$ 2k. */
export function formatEixoMoeda(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return 'R$\u00A00'
  const sinal = n < 0 ? '−' : ''
  const abs = Math.abs(n)
  if (abs >= 1000) {
    const k = abs / 1000
    return `${sinal}R$\u00A0${k.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k`
  }
  return `${sinal}R$\u00A0${abs.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`
}

/**
 * Tom da variação para a cor: `positivo` (bom), `negativo` (ruim) ou `neutro`.
 * Para despesas, subir é ruim.
 */
export function tomVariacao(variacao, { inverso = false } = {}) {
  if (variacao == null || variacao === 0) return 'neutro'
  const subiu = variacao > 0
  return subiu !== inverso ? 'positivo' : 'negativo'
}

/** Link para Transações filtrada pelas despesas do período do relatório. */
export function linkTransacoesDoPeriodo(periodo) {
  if (!periodo?.inicio || !periodo?.fim) return '/transactions'
  const params = new URLSearchParams({ tipo: 'DESPESA', inicio: periodo.inicio, fim: periodo.fim })
  return `/transactions?${params.toString()}`
}
