import {
  datesIguais,
  defaultMesAtualDateRange,
  filtrosPeriodoSaoPadrao,
  formatDateParam,
  parseDateParam,
  periodoFromDateRange,
} from './dateRangeFilterUtils.js'

const TIPOS_FILTRO_URL = new Set(['RECEITA', 'DESPESA', 'TRANSFERENCIA'])

export const DEFAULT_TRANSACTION_FILTROS = () => {
  const { start, end } = defaultMesAtualDateRange()
  return {
    dataInicio: start,
    dataFim: end,
    categoria: null,
    tipo: 'TODOS',
    recurso: 'TODOS',
    busca: '',
  }
}

/**
 * Filtros iniciais a partir da URL (`?tipo=DESPESA&inicio=YYYY-MM-DD&fim=YYYY-MM-DD`), usados pelos
 * atalhos de outras telas. Sem parâmetros válidos, devolve o padrão (mês atual).
 */
export function filtrosTransacaoFromSearchParams(searchParams) {
  const filtros = DEFAULT_TRANSACTION_FILTROS()
  const tipo = searchParams?.get('tipo')
  const inicio = parseDateParam(searchParams?.get('inicio'))
  const fim = parseDateParam(searchParams?.get('fim'))
  if (TIPOS_FILTRO_URL.has(tipo)) filtros.tipo = tipo
  if (inicio && fim && inicio <= fim) {
    filtros.dataInicio = inicio
    filtros.dataFim = fim
  }
  return filtros
}

export function filtrosTransacaoIguais(a, b) {
  return (
    datesIguais(a.dataInicio, b.dataInicio) &&
    datesIguais(a.dataFim, b.dataFim) &&
    a.categoria === b.categoria &&
    a.tipo === b.tipo &&
    a.recurso === b.recurso &&
    a.busca === b.busca
  )
}

export function filtrosTransacaoSaoPadrao(filtros) {
  return filtrosTransacaoIguais(filtros, DEFAULT_TRANSACTION_FILTROS())
}

export function periodoFromFiltros(filtros) {
  return periodoFromDateRange(filtros?.dataInicio)
}

export function buildTransactionApiFiltros(filtros = {}) {
  const { dataInicio, dataFim, ...rest } = filtros
  return {
    ...rest,
    dataInicio: formatDateParam(dataInicio) ?? undefined,
    dataFim: formatDateParam(dataFim) ?? undefined,
  }
}

export { filtrosPeriodoSaoPadrao }
