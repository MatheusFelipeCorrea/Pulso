import { formatCurrency } from '@/design-system/utils/formatCurrency.js'

/** Quanto vale 1 unidade da moeda em reais, ou null sem cotação. */
export function emReais(codigo, cotacoes = {}) {
  if (codigo === 'BRL') return 1
  const bid = Number(cotacoes[codigo]?.bid)
  return Number.isFinite(bid) && bid > 0 ? bid : null
}

export function converter(valor, de, para, cotacoes) {
  const daqui = emReais(de, cotacoes)
  const pra = emReais(para, cotacoes)
  if (!daqui || !pra || !(Number(valor) >= 0)) return null
  return (Number(valor) * daqui) / pra
}

/** Moeda que vale centavos ganha mais casas, senão o preço apareceria como zero. */
export function formatarCotacao(valor) {
  const n = Number(valor)
  if (!Number.isFinite(n)) return '—'
  if (n > 0 && n < 0.1) {
    return n.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 4,
      maximumFractionDigits: 5,
    })
  }
  return formatCurrency(n, 'pt-BR', 'BRL', { sempreVisivel: true })
}

/** Onde o preço de hoje está entre o menor e o maior do período, de 0 a 100. */
export function posicaoNoPeriodo({ atual, minima, maxima } = {}) {
  const [a, min, max] = [atual, minima, maxima].map(Number)
  if (![a, min, max].every(Number.isFinite) || max <= min) return null
  return Math.min(100, Math.max(0, ((a - min) / (max - min)) * 100))
}
