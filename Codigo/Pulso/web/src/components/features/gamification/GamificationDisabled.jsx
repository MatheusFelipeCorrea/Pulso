import { Gamepad2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'

/** Convite exibido quando o módulo está desligado: o menu continua visível e a tela explica como voltar. */
export function GamificationDisabled({ onAtivar, ativando = false, erro = null }) {
  return (
    <section className="ach-convite" aria-labelledby="ach-convite-titulo">
      <div className="ach-convite__ilustracao" aria-hidden="true">
        <Gamepad2 size={44} />
      </div>
      <h2 id="ach-convite-titulo">A gamificação está desligada</h2>
      <p>
        Ative para acompanhar sua sequência, subir de elo, ganhar conquistas, cumprir desafios mensais e responder ao
        quiz do dia. Seu progresso anterior fica guardado.
      </p>
      <Button variant="primary" size="lg" onClick={onAtivar} loading={ativando}>
        Ativar gamificação
      </Button>
      {erro ? (
        <p className="ach-toggle__erro" role="alert">
          {erro}
        </p>
      ) : null}
    </section>
  )
}
