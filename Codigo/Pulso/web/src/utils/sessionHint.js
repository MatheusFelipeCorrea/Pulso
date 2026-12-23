/**
 * PULSO-TASK-223 (PRD-16): a sessão vive em cookies httpOnly, então o navegador só sabe se há
 * usuário logado depois do GET /me. Este marcador (sem dados pessoais) indica que a última
 * verificação terminou autenticada, para a homepage esperar a verificação em vez de piscar.
 */
const SESSION_HINT_KEY = 'pulso:session-hint'

export function hasSessionHint() {
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1'
  } catch {
    return false
  }
}

export function syncSessionHint(isAuthenticated) {
  try {
    if (isAuthenticated) {
      window.localStorage.setItem(SESSION_HINT_KEY, '1')
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY)
    }
  } catch {
    // localStorage indisponível (modo privado/bloqueado): segue sem marcador
  }
}

/** Mantém o marcador alinhado ao estado de autenticação já verificado no store. */
export function watchSessionHint(store) {
  let last = null
  return store.subscribe(() => {
    const { auth } = store.getState()
    if (!auth?.sessionChecked) return
    const current = Boolean(auth.isAuthenticated)
    if (current === last) return
    last = current
    syncSessionHint(current)
  })
}
