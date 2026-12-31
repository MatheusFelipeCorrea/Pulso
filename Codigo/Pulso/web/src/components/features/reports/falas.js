import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatPercentual } from '@/utils/reportUtils.js'

/** "16% a mais que em Novembro/2026". Sem base para comparar, diz isso em vez de inventar um número. */
export function falarVariacao(item, { emReais = false, anterior = 'antes' } = {}) {
  if (!item) return ''
  const n = Number(emReais ? item.variacaoValor : item.variacaoPercentual)
  if (!emReais && item.variacaoPercentual == null) {
    return Number(item.atual) > 0 ? `Não tinha nada em ${anterior}` : `Igual a ${anterior}`
  }
  if (!n) return `Igual a ${anterior}`
  const tamanho = emReais ? formatCurrency(Math.abs(n)) : formatPercentual(n)
  const lado = emReais ? (n > 0 ? 'melhor' : 'pior') : n > 0 ? 'a mais' : 'a menos'
  return `${tamanho} ${lado} que em ${anterior}`
}
