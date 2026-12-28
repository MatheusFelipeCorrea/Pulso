/** Percentual no padrão brasileiro: vírgula decimal e sem casas sobrando ("48,5%", "16%"). */
export function formatPercent(valor, casas = 1) {
  return `${Number(valor ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: casas })}%`
}
