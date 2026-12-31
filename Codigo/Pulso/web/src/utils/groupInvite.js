const CODIGO_TAMANHO = 8
export const GRUPO_CODIGO_REGEX = /^PULSO-[A-Z0-9]{8}$/

export function normalizarCodigoGrupo(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
}

export function formatarCodigoGrupoInput(value) {
  const raw = normalizarCodigoGrupo(value).replace(/[^A-Z0-9-]/g, '')
  if (!raw) return ''

  const withoutPrefix = raw.startsWith('PULSO-') ? raw.slice(6) : raw.replace(/^PULSO-?/, '')
  const suffix = withoutPrefix.replace(/-/g, '').slice(0, CODIGO_TAMANHO)
  return suffix ? `PULSO-${suffix}` : 'PULSO-'
}

export function codigoGrupoCompleto(value) {
  return GRUPO_CODIGO_REGEX.test(normalizarCodigoGrupo(value))
}

export function codigoGrupoParcial(value) {
  const codigo = normalizarCodigoGrupo(value)
  return codigo.length > 0 && !GRUPO_CODIGO_REGEX.test(codigo)
}

export function formatGrupoCodigoDisplay(codigo) {
  return normalizarCodigoGrupo(codigo)
}

export function buildGrupoInviteLink(codigoConvite) {
  const code = normalizarCodigoGrupo(codigoConvite)
  if (!code) return ''
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/groups/join/${encodeURIComponent(code)}`
}
