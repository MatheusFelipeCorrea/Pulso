import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { HandCoins, Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Acerto } from '@/components/illustrations/desenhos/Acerto.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { calcSaldoDivida } from '@/utils/debtBalanceUtils.js'
import { getDebtStatusBadge } from '@/utils/debtStatusUtils.js'
import { formatPersonName } from '@/utils/personName.js'

const dia = (iso) => format(parseISO(iso), "d 'de' MMMM 'de' yyyy", { locale: ptBR })

// eslint-disable-next-line react-refresh/only-export-components -- frase testada junto do componente
export function getPaymentHistoryText(divida, pagamento) {
  const nome = formatPersonName(divida.nomePessoa)
  const valor = formatCurrency(pagamento.valor)
  return divida.direcao === 'ME_DEVEM' ? `${nome} pagou ${valor}` : `Você pagou ${valor} para ${nome}`
}

export function DebtDetailsModal({ open, onClose, divida, onDeletePayment, deletingPaymentId = null }) {
  if (!divida) return null
  const { valorTotal, valorPago, valorRestante } = calcSaldoDivida(divida)
  const recebe = divida.direcao === 'ME_DEVEM'
  const pagamentos = [...(divida.pagamentos ?? [])].sort(
    (a, b) => new Date(b.dataPagamento) - new Date(a.dataPagamento)
  )

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: formatPersonName(divida.nomePessoa),
        texto: getDebtStatusBadge(divida).label,
        cor: recebe ? 'verde' : 'rosa',
        desenho: <Acerto />,
      }}
    >
      <CorpoDaJanela
        rodape={
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        }
      >
        <div className="recibo">
          <p className="recibo__total">
            {divida.quitada ? 'Era' : recebe ? 'Falta te pagar' : 'Falta você pagar'}
            <strong>{formatCurrency(divida.quitada ? valorTotal : valorRestante)}</strong>
            {divida.quitada && divida.dataQuitacao
              ? `Quitada em ${dia(divida.dataQuitacao)}`
              : `${formatCurrency(valorPago)} de ${formatCurrency(valorTotal)} já ${recebe ? 'voltaram' : 'pagos'}`}
          </p>
          <dl className="recibo__dados">
            <div>
              <dt>Emprestado em</dt>
              <dd>{dia(divida.dataEmprestimo)}</dd>
            </div>
            <div>
              <dt>Pra devolver</dt>
              <dd>{divida.prazoDevolucao ? dia(divida.prazoDevolucao) : 'Sem prazo'}</dd>
            </div>
          </dl>
        </div>
        {divida.observacao ? <p className="nota-solta">{divida.observacao}</p> : null}
        <Pergunta titulo="Pagamentos">
          {pagamentos.length ? (
            <ul>
              {pagamentos.map((p) => (
                <Linha
                  key={p.id}
                  as="li"
                  icone={
                    <Tile cor={recebe ? 'verde' : 'rosa'}>
                      <HandCoins size={19} />
                    </Tile>
                  }
                  nome={getPaymentHistoryText(divida, p)}
                  apoio={[dia(p.dataPagamento), p.observacao].filter(Boolean).join('. ')}
                >
                  {onDeletePayment ? (
                    <Tooltip content="Tirar pagamento" bare>
                      <IconButton
                        variant="ghost"
                        size="sm"
                        ariaLabel={`Tirar pagamento de ${formatCurrency(p.valor)}`}
                        icon={<Trash2 size={17} />}
                        loading={deletingPaymentId === p.id}
                        onClick={() => onDeletePayment(divida, p)}
                      />
                    </Tooltip>
                  ) : null}
                </Linha>
              ))}
            </ul>
          ) : (
            <p className="vazio-curto">
              {divida.quitada ? 'Foi quitada de uma vez, sem pagamentos anotados.' : 'Nenhum pagamento ainda.'}
            </p>
          )}
        </Pergunta>
      </CorpoDaJanela>
    </Modal>
  )
}
