import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronRight, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { calcSaldoDivida } from '@/utils/debtBalanceUtils.js'
import { getDebtStatusBadge } from '@/utils/debtStatusUtils.js'
import { formatPersonName } from '@/utils/personName.js'

const dia = (iso) => (iso ? format(parseISO(iso), "d 'de' MMMM 'de' yyyy", { locale: ptBR }) : null)

/** Dívida quitada: uma linha só, com o jeito de desfazer quando dá. */
function Quitada({ divida, nome, recebe, onView, onReopen }) {
  const { valorPago, valorTotal } = calcSaldoDivida(divida)
  // paga por completo com pagamentos anotados não reabre: o caminho é tirar um pagamento
  const podeReabrir = !(valorPago >= valorTotal && (divida.pagamentos?.length ?? divida.quantidadePagamentos ?? 0) > 0)
  return (
    <li className="ds-card divida-quitada">
      <Avatar name={nome} fallback="color" />
      <span>
        <b>{nome}</b>
        <small>
          {recebe ? 'Te pagou' : 'Você pagou'} {formatCurrency(valorTotal)}
          {divida.dataQuitacao ? `, ${dia(divida.dataQuitacao)}` : ''}
        </small>
      </span>
      {podeReabrir ? (
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<RotateCcw size={17} />}
          aria-label={`Reabrir dívida de ${nome}`}
          onClick={() => onReopen?.(divida)}
        >
          Reabrir
        </Button>
      ) : null}
      <Tooltip content="Ver histórico" bare>
        <IconButton
          variant="ghost"
          size="sm"
          ariaLabel={`Ver detalhes de ${nome}`}
          icon={<ChevronRight size={18} />}
          onClick={() => onView?.(divida)}
        />
      </Tooltip>
    </li>
  )
}

export function DebtCard({ divida, onView, onEdit, onSettle, onDelete, onPayment, onReopen }) {
  const nome = formatPersonName(divida.nomePessoa)
  const recebe = divida.direcao === 'ME_DEVEM'
  if (divida.quitada) return <Quitada {...{ divida, nome, recebe, onView, onReopen }} />

  const { valorTotal, valorPago, valorRestante } = calcSaldoDivida(divida)
  const parte = valorTotal > 0 ? (valorPago / valorTotal) * 100 : 0
  const status = getDebtStatusBadge(divida)

  return (
    <li className="divida" data-lado={recebe ? 'recebe' : 'paga'}>
      <header>
        <Avatar name={nome} fallback="primary" className="divida__foto" />
        <span>
          <b>{nome}</b>
          {recebe ? 'te deve' : 'você deve'}
        </span>
        <span className="divida__acoes">
          <Tooltip content="Editar" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Editar empréstimo de ${nome}`}
              icon={<Pencil size={17} />}
              onClick={() => onEdit?.(divida)}
            />
          </Tooltip>
          <Tooltip content="Excluir" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Excluir empréstimo de ${nome}`}
              icon={<Trash2 size={17} />}
              onClick={() => onDelete?.(divida)}
            />
          </Tooltip>
        </span>
      </header>
      <div>
        <span className={`divida__prazo${status.atrasada ? ' divida__prazo--atrasada' : ''}`}>{status.label}</span>
        <p>
          Falta
          <strong>{formatCurrency(valorRestante)}</strong>
          {divida.observacao || `Desde ${dia(divida.dataEmprestimo)}`}
        </p>
      </div>
      {valorPago > 0 ? (
        <div className="divida__pago">
          <span aria-hidden="true">
            <i style={{ width: `${parte}%` }} />
          </span>
          {formatCurrency(valorPago)} de {formatCurrency(valorTotal)} já {recebe ? 'voltaram' : 'pagos'}
        </div>
      ) : null}
      <footer>
        <button
          type="button"
          className="btn-heroi btn-heroi--claro"
          aria-label={`Registrar pagamento de ${nome}`}
          onClick={() => onPayment?.(divida)}
        >
          {recebe ? 'Recebi' : 'Paguei'}
        </button>
        <button
          type="button"
          className="btn-heroi"
          aria-label={`Quitar dívida de ${nome}`}
          onClick={() => onSettle?.(divida)}
        >
          Quitar
        </button>
        <button
          type="button"
          className="btn-heroi"
          aria-label={`Ver detalhes de ${nome}`}
          onClick={() => onView?.(divida)}
        >
          Histórico
        </button>
      </footer>
    </li>
  )
}
