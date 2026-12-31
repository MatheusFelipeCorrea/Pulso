import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Undo2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Acerto } from '@/components/illustrations/desenhos/Acerto.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { quemPagou } from './ExpenseSplitCard.jsx'

const dia = (iso) => format(parseISO(iso), "d 'de' MMMM", { locale: ptBR })

const situacao = (p) => {
  if (p.pagouAConta) return 'Pagou a conta toda'
  if (p.status !== 'PAGO') return 'Falta pagar'
  return p.dataPagamento ? `Pagou em ${dia(p.dataPagamento)}` : 'Pagou'
}

export function ExpenseSplitDetailsModal({ open, onClose, divisao, onDesfazerPagamento }) {
  if (!divisao) return null
  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{ titulo: divisao.titulo, texto: quemPagou(divisao), cor: 'roxo', desenho: <Acerto /> }}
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
            {divisao.tipo === 'IGUAL' ? 'Dividido igual' : 'Cada um com um valor'}
            <strong>{formatCurrency(divisao.valorTotal)}</strong>
            {divisao.quitadaEm ? `Tudo acertado em ${dia(divisao.quitadaEm)}` : 'Ainda em aberto'}
          </p>
          <ul>
            {(divisao.participantes ?? []).map((p) => (
              <li key={p.id}>
                <Avatar name={p.nome} size="sm" fallback="color" />
                <span>
                  {p.nome}
                  <small>{situacao(p)}</small>
                  {/* quem pagou a conta não volta a dever (PULSO-TASK-197) */}
                  {onDesfazerPagamento && p.status === 'PAGO' && !p.pagouAConta ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Undo2 size={16} />}
                      aria-label={`Desfazer pagamento de ${p.nome}`}
                      onClick={() => onDesfazerPagamento(divisao, p)}
                    >
                      Desfazer
                    </Button>
                  ) : null}
                </span>
                <strong>{formatCurrency(p.valor)}</strong>
              </li>
            ))}
          </ul>
        </div>
        {divisao.observacao ? <p className="nota-solta">{divisao.observacao}</p> : null}
      </CorpoDaJanela>
    </Modal>
  )
}
