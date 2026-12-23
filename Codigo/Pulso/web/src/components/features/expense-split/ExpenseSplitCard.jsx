import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bell, Calendar, Check, Eye, Pencil, Trash2 } from 'lucide-react'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Badge } from '@/design-system/components/data-display/Badge/Badge.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { getParticipantesVisiveis, getPagador } from '@/utils/expenseSplitUtils.js'

function formatDate(iso) {
  if (!iso) return '—'
  return format(parseISO(iso), 'dd/MM/yyyy', { locale: ptBR })
}

export function ExpenseSplitCard({
  divisao,
  onView,
  onEdit,
  onDelete,
  onMarcarPago,
  onCriarLembrete,
}) {
  const participantes = getParticipantesVisiveis(divisao)
  const pagador = getPagador(divisao)
  const pagos = participantes.filter((p) => p.status === 'PAGO')
  const valorPendente = participantes
    .filter((p) => p.status !== 'PAGO')
    .reduce((acc, p) => acc + Number(p.valor ?? 0), 0)
  const progresso = participantes.length ? Math.round((pagos.length / participantes.length) * 100) : 0

  return (
    <li className="expense-split-card">
      <div className="expense-split-card__header">
        <span
          className="expense-split-card__icon"
          style={{
            color: divisao.cor ?? undefined,
            background: divisao.cor
              ? `color-mix(in srgb, ${divisao.cor} 14%, transparent)`
              : undefined,
          }}
          aria-hidden
        >
          {resolveBadgeIcon(divisao.icone ?? 'Receipt', { size: 18 })}
        </span>
        <div className="expense-split-card__heading">
          <h3 className="expense-split-card__title">{divisao.titulo}</h3>
          <span className="expense-split-card__date">
            <Calendar size={12} aria-hidden /> {formatDate(divisao.data)}
          </span>
        </div>
        <strong className="expense-split-card__total">{formatCurrency(divisao.valorTotal)}</strong>
      </div>

      {pagador ? (
        <div className="expense-split-card__payer">
          <Avatar name={pagador.nome} size="xs" fallback="color" />
          <span>
            <strong>{pagador.nome}</strong> pagou a conta
          </span>
        </div>
      ) : null}

      {participantes.length > 0 ? (
        <div className="expense-split-card__progress">
          <div className="expense-split-card__progress-labels">
            <span>
              {pagos.length} de {participantes.length} {participantes.length === 1 ? 'pago' : 'pagos'}
            </span>
            {valorPendente > 0 ? (
              <span className="expense-split-card__progress-pending">
                Falta {formatCurrency(valorPendente)}
              </span>
            ) : (
              <span className="expense-split-card__progress-done">Tudo acertado</span>
            )}
          </div>
          <div
            className="expense-split-card__progress-track"
            role="progressbar"
            aria-label={`Pagamentos de ${divisao.titulo}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progresso}
          >
            <span className="expense-split-card__progress-fill" style={{ width: `${progresso}%` }} />
          </div>
        </div>
      ) : null}

      <ul className="expense-split-card__participants">
        {participantes.map((participante) => {
          const pago = participante.status === 'PAGO'
          return (
            <li
              key={participante.id}
              className={`expense-split-card__participant expense-split-card__participant--${pago ? 'pago' : 'pendente'}`}
            >
              <Avatar name={participante.nome} size="sm" fallback="color" />
              <div className="expense-split-card__participant-info">
                <span className="expense-split-card__participant-name" title={participante.nome}>
                  {participante.nome}
                </span>
                <strong className="expense-split-card__participant-value">
                  {formatCurrency(participante.valor)}
                </strong>
              </div>
              <Badge variant={pago ? 'success' : 'warning'} size="sm">
                {pago ? 'Pago' : 'Pendente'}
              </Badge>
              {!pago ? (
                <div className="expense-split-card__participant-actions">
                  <Tooltip content="Marcar como pago">
                    <IconButton
                      variant="ghost"
                      size="sm"
                      ariaLabel={`Marcar ${participante.nome} como pago`}
                      icon={<Check size={14} />}
                      onClick={() => onMarcarPago?.(divisao, participante)}
                    />
                  </Tooltip>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>

      <footer className="expense-split-card__footer" role="group" aria-label={`Ações de ${divisao.titulo}`}>
        <button
          type="button"
          className="expense-split-card__details-btn"
          aria-label={`Ver detalhes de ${divisao.titulo}`}
          onClick={() => onView?.(divisao)}
        >
          <Eye size={15} aria-hidden />
          <span>Ver detalhes</span>
        </button>

        <div className="expense-split-card__toolbar">
          {participantes.some((p) => p.status === 'PENDENTE') ? (
            <Tooltip content="Lembrar de cobrar">
              <button
                type="button"
                className="expense-split-card__action expense-split-card__action--remind"
                aria-label={`Lembrar de cobrar — ${divisao.titulo}`}
                onClick={() => onCriarLembrete?.(divisao)}
              >
                <Bell size={15} aria-hidden />
              </button>
            </Tooltip>
          ) : null}
          <Tooltip content="Editar divisão">
            <button
              type="button"
              className="expense-split-card__action expense-split-card__action--edit"
              aria-label={`Editar ${divisao.titulo}`}
              onClick={() => onEdit?.(divisao)}
            >
              <Pencil size={15} aria-hidden />
            </button>
          </Tooltip>
          <Tooltip content="Excluir divisão">
            <button
              type="button"
              className="expense-split-card__action expense-split-card__action--delete"
              aria-label={`Excluir ${divisao.titulo}`}
              onClick={() => onDelete?.(divisao)}
            >
              <Trash2 size={15} aria-hidden />
            </button>
          </Tooltip>
        </div>
      </footer>
    </li>
  )
}
