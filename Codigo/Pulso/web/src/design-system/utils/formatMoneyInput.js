/**
 * Utilitários para máscara monetária (InputMoney)
 * Formato pt-BR: #.##0,00
 */

export function formatMoneyMask(value, locale = 'pt-BR') {
  const numeric = typeof value === 'number' && !Number.isNaN(value) ? value : 0
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric)
}

/** Maior valor aceito nos campos de dinheiro: R$ 999.999.999,99 */
const MAX_DIGITOS = 11

/**
 * Converte o que foi digitado em número, tratando os dois últimos dígitos como centavos.
 * Passou do limite, os dígitos a mais são ignorados.
 */
export function digitsToNumber(digits) {
  const limpos = String(digits).replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITOS)
  return parseInt(limpos || '0', 10) / 100
}

/**
 * Lê um valor colado: "R$ 1.234,56", "1234,5", "1,234.56" ou "1234" (sem centavos = reais).
 * @returns {number|null} null quando o texto não tem um valor
 */
export function parseMoneyText(text) {
  const bruto = String(text ?? '').replace(/[^\d.,]/g, '').replace(/^[.,]+|[.,]+$/g, '')
  if (!/\d/.test(bruto)) return null
  const ultimo = Math.max(bruto.lastIndexOf(','), bruto.lastIndexOf('.'))
  const casas = ultimo < 0 ? 0 : bruto.length - ultimo - 1
  const separador = bruto[ultimo]
  // 1.234 é mil duzentos e trinta e quatro; 1.23 e 1,2 têm centavos
  const temCentavos = casas > 0 && casas <= 2 && bruto.indexOf(separador) === ultimo
  const inteiro = (temCentavos ? bruto.slice(0, ultimo) : bruto).replace(/\D/g, '') || '0'
  const centavos = temCentavos ? bruto.slice(ultimo + 1).padEnd(2, '0') : '00'
  const valor = Number(`${inteiro}.${centavos}`)
  return valor < 1e9 ? valor : null
}
