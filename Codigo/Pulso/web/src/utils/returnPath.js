/** Página pedida antes do login. Fica no sessionStorage para sobreviver ao redirect do Google. */
const KEY = 'pulso:return-path'

/** Só caminhos da própria aplicação: nada de `//host` ou URL absoluta. */
const isInternalPath = (path) =>
  typeof path === 'string' && /^\/(?![/\\])/.test(path) && !path.includes('\\') && !path.startsWith('/login')

export function saveReturnPath(path) {
  try {
    if (isInternalPath(path)) window.sessionStorage.setItem(KEY, path)
  } catch {
    // sessionStorage indisponível: segue para a rota padrão
  }
}

export function peekReturnPath() {
  try {
    const path = window.sessionStorage.getItem(KEY)
    return isInternalPath(path) ? path : null
  } catch {
    return null
  }
}

export function clearReturnPath() {
  try {
    window.sessionStorage.removeItem(KEY)
  } catch {
    // ver saveReturnPath
  }
}
