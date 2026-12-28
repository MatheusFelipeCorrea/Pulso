import { mascararValor } from '@/design-system/utils/valoresOcultos.js'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { TRIP_EXPENSE_CATEGORY_MAP } from '@/utils/tripExpenseCategories.js'

export function formatTripDetailDate(iso) {
  if (!iso) return ''
  try {
    const formatted = format(parseISO(iso), 'LLL/yyyy', { locale: ptBR })
    return formatted.charAt(0).toUpperCase() + formatted.slice(1).replace('.', '')
  } catch {
    return ''
  }
}

export function formatTripRateUpdatedAt(iso) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

/** Formata `value` na moeda `moeda` (R$ para BRL). Retorna "—" para valor inválido. */
export function formatTripMoney(value, moeda = 'BRL') {
  if (value === null || value === undefined || value === '') return '—'
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'
  const code = String(moeda || 'BRL').toUpperCase()
  try {
    return mascararValor(
      amount.toLocaleString('pt-BR', {
        style: 'currency',
        currency: code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      code
    )
  } catch {
    return `${code} ${amount.toFixed(2)}`
  }
}

/** PULSO-TASK-215 (PRD-11): moeda em que a pretensão foi digitada (legado = BRL). */
export function getExpenseCurrency(despesa) {
  return String(despesa?.moedaValor || 'BRL').toUpperCase()
}

/**
 * Valor da pretensão em BRL: usa `valorBrl` da API; respostas antigas (sem o campo) eram BRL.
 * Pretensão em moeda estrangeira sem cotação retorna `null`.
 */
export function getExpenseValueBrl(despesa) {
  if (despesa?.valorBrl !== undefined) {
    return despesa.valorBrl === null ? null : Number(despesa.valorBrl) || 0
  }
  return getExpenseCurrency(despesa) === 'BRL' ? Number(despesa?.valorEstimado) || 0 : null
}

/**
 * PULSO-TASK-215 (PRD-11): valor na moeda da viagem (principal) + conversão em R$.
 * Pretensões legadas (gravadas em BRL) usam `valorMoeda` da API para a moeda local.
 * PULSO-TASK-234: compartilhado entre a viagem individual e a viagem do grupo.
 */
export function formatExpenseValues(despesa, moeda = 'BRL') {
  const moedaViagem = String(moeda || 'BRL').toUpperCase()
  const moedaRegistro = getExpenseCurrency(despesa)
  const local =
    moedaRegistro === moedaViagem
      ? despesa.valorEstimado
      : despesa.valorMoeda ?? null
  const brl = getExpenseValueBrl(despesa)

  if (moedaViagem === 'BRL') {
    return { principal: formatCurrency(brl ?? despesa.valorEstimado), secundario: null }
  }
  if (local === null) {
    return {
      principal: formatTripMoney(despesa.valorEstimado, moedaRegistro),
      secundario: 'Cotação indisponível',
    }
  }
  return {
    principal: formatTripMoney(local, moedaViagem),
    secundario: brl === null ? 'Cotação indisponível' : `≈ ${formatCurrency(brl)}`,
  }
}

/** Cotação válida (> 0) ou `null`. */
export function parseValidRate(rateBid) {
  const rate = Number(rateBid)
  return rateBid != null && Number.isFinite(rate) && rate > 0 ? rate : null
}

/**
 * PULSO-TASK-215 (PRD-11): valor da pretensão na moeda do formulário (`valueCurrency`).
 * Pretensão gravada em outra moeda (legado em BRL) usa `valorMoeda` da API ou converte pela
 * cotação; sem conversão possível retorna `null`.
 */
export function resolveExpenseFormValue(despesa, valueCurrency = 'BRL', rateBid = null) {
  if (!despesa) return 0
  const moedaRegistro = getExpenseCurrency(despesa)
  const valor = Number(despesa.valorEstimado) || 0
  if (moedaRegistro === valueCurrency) return valor
  if (despesa.valorMoeda !== undefined && despesa.valorMoeda !== null) {
    return Number(despesa.valorMoeda) || 0
  }
  const rate = parseValidRate(rateBid)
  if (moedaRegistro === 'BRL' && rate) return Math.round((valor / rate) * 100) / 100
  return null
}

export function buildCategoryBreakdown(despesas = []) {
  const totals = despesas.reduce((acc, item) => {
    // PULSO-TASK-215 (PRD-11): breakdown em BRL conforme a moeda de cada pretensão.
    // const value = Number(item.valorEstimado) || 0
    const value = getExpenseValueBrl(item) ?? 0
    acc[item.categoria] = (acc[item.categoria] ?? 0) + value
    return acc
  }, {})

  const grandTotal = Object.values(totals).reduce((sum, value) => sum + value, 0)

  return Object.entries(totals)
    .map(([categoria, valor]) => ({
      categoria,
      label: TRIP_EXPENSE_CATEGORY_MAP[categoria]?.tableLabel ?? categoria,
      valor,
      percentual: grandTotal > 0 ? (valor / grandTotal) * 100 : 0,
    }))
    .sort((left, right) => right.valor - left.valor)
}

export function calcTripTotalInCurrency(totalBrl, moeda, rateBid) {
  const total = Number(totalBrl) || 0
  if (moeda === 'BRL') return total
  const rate = Number(rateBid)
  if (!Number.isFinite(rate) || rate <= 0) return total
  return total / rate
}

/**
 * PULSO-TASK-215 (PRD-11): totais da viagem. A API soma cada pretensão conforme `moedaValor`
 * (`totalBrl`/`totalMoeda`/`cotacaoIndisponivel`); sem esses campos (API antiga) mantém o
 * cálculo anterior (`totalBrl ÷ bid`). Total indisponível vira `undefined` ("—").
 */
export function resolveTripTotals(viagem, rateBid) {
  if (!viagem) return { totalBrl: undefined, totalMoeda: undefined, cotacaoIndisponivel: false }

  if (viagem.totalMoeda !== undefined || viagem.cotacaoIndisponivel !== undefined) {
    const indisponivel = Boolean(viagem.cotacaoIndisponivel)
    const totalMoeda =
      viagem.totalMoeda === null || viagem.totalMoeda === undefined
        ? undefined
        : Number(viagem.totalMoeda)
    return {
      totalBrl: indisponivel ? undefined : Number(viagem.totalBrl) || 0,
      totalMoeda,
      cotacaoIndisponivel: indisponivel,
    }
  }

  const bid = Number(rateBid)
  const hasRate = viagem.moeda === 'BRL' || (Number.isFinite(bid) && bid > 0)
  return {
    totalBrl: Number(viagem.totalBrl) || 0,
    totalMoeda: hasRate ? calcTripTotalInCurrency(viagem.totalBrl, viagem.moeda, rateBid) : undefined,
    cotacaoIndisponivel: false,
  }
}
