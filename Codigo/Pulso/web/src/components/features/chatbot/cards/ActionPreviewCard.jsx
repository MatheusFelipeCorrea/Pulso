import { BellPlus, Check, PiggyBank, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Badge } from '@/design-system/components/data-display/Badge/Badge.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { resumoDaAcao, ROTULO_STATUS } from '@/utils/chatbotUtils.js'

const VARIANTE_STATUS = { PENDENTE: 'warning', CONFIRMADA: 'success', DESCARTADA: 'neutral' }
const DESTINO = { APORTE: { to: '/goals', rotulo: 'Ver metas' }, LEMBRETE: { to: '/calendar', rotulo: 'Ver calendário' } }

/** Aporte em meta ou lembrete proposto pelo assistente: só acontece depois do "Confirmar". */
export function ActionPreviewCard({ mensagem, ocupado, onConfirmar, onDescartar }) {
  const acao = mensagem.metadados?.acao
  if (!acao) return null
  const Icone = acao.tipo === 'APORTE' ? PiggyBank : BellPlus

  return (
    <div className="chat-card" aria-label="Ação sugerida">
      <div className="chat-action">
        <span className="chat-action__icon" aria-hidden>
          <Icone size={20} />
        </span>
        <div className="chat-action__info">
          <strong>{resumoDaAcao(acao, formatCurrency)}</strong>
          <Badge variant={VARIANTE_STATUS[acao.status] ?? 'neutral'} size="sm">
            {ROTULO_STATUS[acao.status] ?? acao.status}
          </Badge>
        </div>
      </div>

      {acao.status === 'PENDENTE' ? (
        <div className="chat-card__actions">
          <Button size="sm" leftIcon={<Check size={16} />} onClick={() => onConfirmar(mensagem)} loading={ocupado}>
            Confirmar
          </Button>
          <Button size="sm" variant="outline" leftIcon={<X size={16} />} onClick={() => onDescartar(mensagem)} disabled={ocupado}>
            Cancelar
          </Button>
        </div>
      ) : null}

      {acao.status === 'CONFIRMADA' && DESTINO[acao.tipo] ? (
        <Link className="chat-link" to={DESTINO[acao.tipo].to}>
          {DESTINO[acao.tipo].rotulo}
        </Link>
      ) : null}
    </div>
  )
}
