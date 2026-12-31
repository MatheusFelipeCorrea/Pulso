import { useSyncExternalStore } from 'react'
import { WifiOff } from 'lucide-react'

const assinar = (avisar) => {
  window.addEventListener('online', avisar)
  window.addEventListener('offline', avisar)
  return () => {
    window.removeEventListener('online', avisar)
    window.removeEventListener('offline', avisar)
  }
}

/** Faixa que aparece quando a internet cai e some sozinha quando volta. */
export function SemInternet() {
  const online = useSyncExternalStore(assinar, () => navigator.onLine !== false, () => true)
  return (
    <div role="status" aria-live="polite">
      {online ? null : (
        <p className="faixa-sem-internet">
          <WifiOff size={18} aria-hidden="true" />
          Você tá sem internet. O que já está na tela continua aqui, mas nada novo é salvo até a conexão voltar.
        </p>
      )}
    </div>
  )
}
