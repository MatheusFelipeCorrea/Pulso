// PULSO-TASK-176 (SEC-13): links informados pelo usuário só podem usar http(s).
export function isHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const { protocol } = new URL(value.trim())
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

export function getSafeHttpUrl(value) {
  return isHttpUrl(value) ? value.trim() : null
}
