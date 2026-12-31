import { Check, Clock, X } from 'lucide-react'

const ICONE = { PENDENTE: Clock, CONFIRMADA: Check }

export function Situacao({ status, children }) {
  const Icone = ICONE[status] ?? X
  return (
    <span className="chat-situacao" data-status={status}>
      <Icone size={15} aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}
