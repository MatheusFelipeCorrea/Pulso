import { useEffect, useState } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { InputNumber } from '@/design-system/components/inputs/InputNumber/InputNumber.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { VtConta } from './VtConta.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { toISODate } from '@/utils/transportUtils.js'
import { Onibus } from '@/components/illustrations/desenhos/Onibus.jsx'

const DEFAULT_PASSAGEM = 4.8

export function VtUsageModal({ open, saldo, valorPadrao, dia, onClose, onSubmit, submitting, error }) {
  const [quantidade, setQuantidade] = useState(2)
  const [valorPorPassagem, setValorPorPassagem] = useState(DEFAULT_PASSAGEM)
  const [data, setData] = useState(() => new Date())
  const [salvarPadrao, setSalvarPadrao] = useState(true)
  const [localError, setLocalError] = useState('')

  const saldoNum = Number(saldo?.saldoRestante ?? 0)
  const totalUsado = quantidade * valorPorPassagem
  const novoSaldo = saldoNum - totalUsado

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setQuantidade(2)
    setValorPorPassagem(valorPadrao ? Number(valorPadrao) : DEFAULT_PASSAGEM)
    setData(dia ?? new Date())
    setSalvarPadrao(true)
    setLocalError('')
  }, [open, valorPadrao, dia])

  const handleSubmit = (e) => {
    e.preventDefault()
    setLocalError('')
    if (quantidade < 1) {
      setLocalError('Coloca pelo menos 1 passagem')
      return
    }
    if (valorPorPassagem <= 0) {
      setLocalError('Diz quanto custa a passagem')
      return
    }
    if (totalUsado > saldoNum + 0.001) {
      setLocalError(`Não dá, seu vale tem ${formatCurrency(saldoNum)}.`)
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
        texto: `Seu vale tem ${formatCurrency(saldoNum)}.`,
        cor: 'azul',
        desenho: <Onibus />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              Anotar uso
            </Button>
          </>
        }
      >
        <Pergunta titulo="Quantas passagens?">
          <Chips
            aria-label="Quantas passagens"
            value={quantidade}
            onChange={setQuantidade}
            options={[1, 2, 3, 4].map((n) => ({
              value: n,
              label: { 1: '1, só ida', 2: '2, ida e volta' }[n] ?? String(n),
            }))}
          />
          <InputNumber label="Ou digita" value={quantidade} onChange={(n) => setQuantidade(Number(n) || 0)} min={1} />
        </Pergunta>
        <div className="janela__dupla">
          <InputMoney
            label="Quanto custa cada?"
            value={valorPorPassagem}
            onChange={setValorPorPassagem}
            disabled={submitting}
          />
          <DatePicker label="Que dia foi?" value={data} onChange={setData} disabled={submitting} />
        </div>
        <VtConta itens={[`${quantidade} × ${formatCurrency(valorPorPassagem)}`]} total={totalUsado} sobra={novoSaldo} />
        <Toggle
          checked={salvarPadrao}
          onChange={setSalvarPadrao}
          label="Guardar esse preço"
          description="Já vem preenchido na próxima."
          disabled={submitting}
        />
        {displayError ? (
          <p className="pergunta__erro" role="alert">
            {displayError}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
