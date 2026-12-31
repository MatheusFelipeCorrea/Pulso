import { useEffect, useState } from 'react'
import { Bus, Calculator, Minus, Plus } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { toISODate } from '@/utils/transportUtils.js'
import { Onibus } from '@/components/illustrations/desenhos/Onibus.jsx'

const DEFAULT_PASSAGEM = 4.8

export function VtUsageModal({
  open,
  saldo,
  valorPadrao,
  onClose,
  onSubmit,
  submitting,
  error,
}) {
  const [quantidade, setQuantidade] = useState(2)
  const [valorPorPassagem, setValorPorPassagem] = useState(DEFAULT_PASSAGEM)
  const [data, setData] = useState(() => new Date())
  const [salvarPadrao, setSalvarPadrao] = useState(true)
  const [localError, setLocalError] = useState('')

  const saldoNum = Number(saldo?.saldoRestante ?? 0)
  const passagensMes = saldo?.passagensUsadas ?? 0
  const totalUsado = quantidade * valorPorPassagem
  const novoSaldo = saldoNum - totalUsado

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setQuantidade(2)
    setValorPorPassagem(valorPadrao ? Number(valorPadrao) : DEFAULT_PASSAGEM)
    setData(new Date())
    setSalvarPadrao(true)
    setLocalError('')
  }, [open, valorPadrao])

  const handleSubmit = (e) => {
    e.preventDefault()
    setLocalError('')
    if (quantidade < 1) {
      setLocalError('Quantidade de passagens deve ser pelo menos 1')
      return
    }
    if (valorPorPassagem <= 0) {
      setLocalError('Valor por passagem deve ser maior que zero')
      return
    }
    if (totalUsado > saldoNum + 0.001) {
      setLocalError(
        `Saldo insuficiente. Você tem apenas ${formatCurrency(saldoNum)} disponível.`
      )
      return
    }

    onSubmit({
      quantidade,
      valorPorPassagem,
      data: toISODate(data),
      salvarValorPadrao: salvarPadrao,
    })
  }

  const displayError = error || localError

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="lg"
      capa={{
        titulo: 'Usei passagem',
        cor: 'azul',
        desenho: <Onibus />,
      }}
    >
      <form className="janela" onSubmit={handleSubmit} noValidate>
        <div className="janela__corpo">
          <div className="vt-info-card">
            <div className="vt-info-card__icon vt-info-card__icon--bus" aria-hidden>
              <Bus size={22} />
            </div>
            <div className="vt-info-card__content">
              <p className="vt-info-card__label">
                Saldo VT atual:{' '}
                <strong className="vt-info-card__value-inline">{formatCurrency(saldoNum)}</strong>
              </p>
              <p className="vt-info-card__label">
                Passagens usadas este mês:{' '}
                <strong className="vt-info-card__value-inline">{passagensMes}</strong>
              </p>
            </div>
          </div>

          <div className="vt-form-field">
            <label className="ds-rotulo" htmlFor="vt-uso-quantidade">Quantidade de passagens</label>
            <div className="vt-stepper" id="vt-uso-quantidade">
              <IconButton
                variant="secondary"
                size="sm"
                icon={<Minus size={16} />}
                ariaLabel="Diminuir quantidade"
                onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                disabled={submitting || quantidade <= 1}
              />
              <span className="vt-stepper__value">{quantidade}</span>
              <IconButton
                variant="secondary"
                size="sm"
                icon={<Plus size={16} />}
                ariaLabel="Aumentar quantidade"
                onClick={() => setQuantidade((q) => q + 1)}
                disabled={submitting}
              />
            </div>
            <p className="ds-dica">Informe quantas passagens você utilizou</p>
          </div>

          <div className="vt-form-field">
            <label className="ds-rotulo" htmlFor="vt-uso-valor">Valor por passagem</label>
            <InputMoney
              id="vt-uso-valor"
              value={valorPorPassagem}
              onChange={setValorPorPassagem}
              disabled={submitting}
            />
            <p className="ds-dica">Valor padrão da sua região</p>
          </div>

          <div className="vt-form-field">
            <label className="ds-rotulo" htmlFor="vt-uso-data">Data</label>
            <DatePicker
              id="vt-uso-data"
              value={data}
              onChange={setData}
              disabled={submitting}
            />
            <p className="ds-dica">Data em que você utilizou o VT</p>
          </div>

          <div className="vt-info-card vt-info-card--calc">
            <div className="vt-info-card__icon vt-info-card__icon--calc" aria-hidden>
              <Calculator size={20} />
            </div>
            <div className="vt-info-card__content">
              <p className="vt-info-card__label">
                Total do uso:{' '}
                <strong className="vt-info-card__value-inline">
                  {formatCurrency(valorPorPassagem)} × {quantidade} = {formatCurrency(totalUsado)}
                </strong>
              </p>
              <p className="vt-info-card__value">
                Novo saldo VT: {formatCurrency(Math.max(0, novoSaldo))}
              </p>
            </div>
          </div>

          <div className="vt-form-field vt-form-field--toggle">
            <Toggle
              checked={salvarPadrao}
              onChange={setSalvarPadrao}
              label="Salvar valor da passagem como padrão"
              description="Usar este valor como padrão nas próximas vezes"
              disabled={submitting}
            />
            <p className="ds-dica">Mantém o valor unitário para os próximos registros de uso</p>
          </div>

          {displayError ? (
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
              Registrar uso
            </Button>
          </>
        </footer>
      </form>
    </Modal>
  )
}
