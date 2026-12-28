/**
 * Datas sem hora (`@db.Date`) chegam da API como `2026-12-25T00:00:00.000Z`. Convertê-las com
 * `new Date()` / `parseISO` mostrava o dia anterior no fuso do Brasil.
 */
export function parseDateOnly(valor) {
  if (!valor) return null
  if (valor instanceof Date) return valor
  const [ano, mes, dia] = String(valor).slice(0, 10).split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

/** Dia local em `YYYY-MM-DD` (sem passar por UTC, que virava o dia depois das 21h). */
export function toDateOnly(data) {
  const doisDigitos = (n) => String(n).padStart(2, '0')
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`
}
