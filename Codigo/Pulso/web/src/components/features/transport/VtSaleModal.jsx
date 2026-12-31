import { useEffect, useState } from 'react'
import { Bus, CheckCircle2, Info, User } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { toISODate } from '@/utils/transportUtils.js'
import { cn } from '@/design-system/utils/cn.js'
import { Acerto } from '@/components/illustrations/desenhos/Acerto.jsx'

export function VtSaleModal({ open, saldo, onClose, onSubmit, submitting, error }) {
  const [nomeComprador, setNomeComprador] = useState('')
  const [dataVenda, setDataVenda] = useState(() => new Date())
  const [valorNominal, setValorNominal] = useState(0)
  const [valorRecebido, setValorRecebido] = useState(0)
  const [localError, setLocalError] = useState('')

  const saldoNum = Number(saldo?.saldoRestante ?? 0)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setNomeComprador('')
    setDataVenda(new Date())
    setValorNominal(0)
    setValorRecebido(0)
    setLocalError('')
  }, [open])

  const diferenca = valorRecebido - valorNominal
  const novoSaldo = saldoNum - valorNominal

  const handleSubmit = (e) => {
    e.preventDefault()
    setLocalError('')
    if (!nomeComprador.trim()) {
      setLocalError('Informe o comprador')
      return
    }
    if (valorNominal <= 0 || valorRecebido <= 0) {
      setLocalError('Valor nominal e valor recebido devem ser maiores que zero')
      return
    }
    if (valorNominal > saldoNum + 0.001) {
      setLocalError(
        `Saldo insuficiente. Você tem apenas ${formatCurrency(saldoNum)} disponível.`
      )
      return
    }

    onSubmit({
      nomeComprador: nomeComprador.trim(),
      dataVenda: toISODate(dataVenda),
      valorNominal,
      valorRecebido,
    })
  }

  const displayError = error || localError
  const diffTone = diferenca > 0 ? 'positive' : diferenca < 0 ? 'negative' : 'neutral'

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: 'Vendi passagem',
        cor: 'verde',
        desenho: <Acerto />,
      }}
    >
      <form className="janela" onSubmit={handleSubmit} noValidate>
        <div className="janela__corpo">
          <div className="vt-info-card">
            <div className="vt-info-card__icon vt-info-card__icon--bus" aria-hidden>
              <Bus size={22} />
            </div>
            <div className="vt-info-card__content">
              <p className="vt-info-card__label">Saldo VT disponível para venda</p>
              <p className="vt-info-card__value">{formatCurrency(saldoNum)}</p>
              <p className="vt-info-card__status vt-info-card__status--ok">
                <CheckCircle2 size={14} aria-hidden />
                Disponível para vender
              </p>
            </div>
          </div>

          <div className="vt-form-field">
            <label className="ds-rotulo" htmlFor="vt-venda-comprador">Comprador</label>
            <InputText
              id="vt-venda-comprador"
              value={nomeComprador}
              onChange={(e) => setNomeComprador(e.target.value)}
              placeholder="Nome ou apelido do comprador"
              disabled={submitting}
              leftIcon={<User size={16} />}
            />
          </div>

          <div className="vt-form-field">
            <label className="ds-rotulo" htmlFor="vt-venda-data">Data da venda</label>
            <DatePicker
              id="vt-venda-data"
              value={dataVenda}
              onChange={setDataVenda}
              disabled={submitting}
            />
          </div>

          <div className="vt-form-field">
            <label className="ds-rotulo" htmlFor="vt-venda-nominal">Valor nominal vendido</label>
            <InputMoney
              id="vt-venda-nominal"
              value={valorNominal}
              onChange={setValorNominal}
              disabled={submitting}
              error={displayError && valorNominal > saldoNum ? displayError : undefined}
            />
            <p className="ds-dica">Valor de face do VT que está vendendo</p>
          </div>

          <div className="vt-form-field">
            <label className="ds-rotulo" htmlFor="vt-venda-recebido">Valor recebido</label>
            <InputMoney
              id="vt-venda-recebido"
              value={valorRecebido}
              onChange={setValorRecebido}
              disabled={submitting}
            />
            <p className="ds-dica">Quanto o comprador te pagou</p>
          </div>

          <div className="vt-summary-card">
            <div className="vt-summary-row">
              <span>Valor nominal</span>
              <span>{formatCurrency(valorNominal)}</span>
            </div>
            <div className="vt-summary-row">
              <span>Valor recebido</span>
              <span>{formatCurrency(valorRecebido)}</span>
            </div>
            <div className="vt-summary-row vt-summary-row--highlight">
              <span>Diferença</span>
              <span className={cn('vt-diff', `vt-diff--${diffTone}`)}>
                {formatCurrency(diferenca)}
                {diferenca < 0 ? ' (perda)' : diferenca > 0 ? ' (ganho)' : ''}
              </span>
            </div>
            <hr className="vt-summary-card__divider" />
            <div className="vt-summary-row vt-summary-row--blue">
              <span>Novo saldo VT após venda</span>
              <strong>{formatCurrency(Math.max(0, novoSaldo))}</strong>
            </div>
            <div className="vt-alert vt-alert--info vt-alert--inset">
              <Info size={16} aria-hidden />
              <p>
                Você pode registrar várias vendas no mesmo mês, desde que haja saldo disponível.
              </p>
            </div>
          </div>

          {displayError && !(valorNominal > saldoNum) ? (
            <p className="vt-field-error" role="alert">
              {displayError}
            </p>
          ) : null}
        </div>

        <footer className="janela__rodape">
          <span />
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              Registrar venda
            </Button>
          </>
        </footer>
      </form>
    </Modal>
  )
}
