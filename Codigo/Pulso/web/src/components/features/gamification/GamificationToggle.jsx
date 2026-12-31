import { useState } from 'react'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'

/**
 * Interruptor "Gamificação ativa". Ligar é direto; desligar pede confirmação (o progresso fica guardado,
 * só o streak recomeça). Reaproveitável em Configurações e no onboarding.
 */
export function GamificationToggle({ ativa, onChange, disabled = false, erro = null, className }) {
  const [confirmando, setConfirmando] = useState(false)

  const aoMudar = (proximo) => {
    if (proximo) onChange?.(true)
    else setConfirmando(true)
  }

  const confirmar = async () => {
    await onChange?.(false)
    setConfirmando(false)
  }

  return (
    <div className={className}>
      <Toggle checked={ativa} onChange={aoMudar} disabled={disabled} aria-label="Jogo ligado" />
      {erro ? (
        <p className="pergunta__erro" role="alert">
          {erro}
        </p>
      ) : null}
      <ConfirmModal
        isOpen={confirmando}
        onClose={() => setConfirmando(false)}
        onConfirm={confirmar}
        title="Desligar o jogo?"
        message="O que você ganhou fica guardado. Só a sequência recomeça quando você voltar."
        confirmLabel="Desligar"
        cancelLabel="Deixar ligado"
        tone="warning"
        loading={disabled}
      />
    </div>
  )
}
