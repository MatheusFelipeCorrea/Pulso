import { useEffect, useState } from 'react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Textarea } from '@/design-system/components/inputs/Textarea/Textarea.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Acerto } from '@/components/illustrations/desenhos/Acerto.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { calcSaldoDivida, roundMoney } from '@/utils/debtBalanceUtils.js'
import { formatPersonName } from '@/utils/personName.js'

export function DebtPaymentModal({ open, onClose, onSubmit, submitting = false, divida = null }) {
  const [valor, setValor] = useState(0)
  const [data, setData] = useState(new Date())
  const [observacao, setObservacao] = useState('')
  const [error, setError] = useState('')
  const dividaId = divida?.id

  useEffect(() => {
    if (!open || !dividaId) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- começa limpo a cada dívida
    setError('')
    setData(new Date())
    setObservacao('')
    setValor(0)
  }, [open, dividaId])

  if (!divida) return null

  const { valorRestante } = calcSaldoDivida(divida)
  const nome = formatPersonName(divida.nomePessoa)
  const recebe = divida.direcao === 'ME_DEVEM'
  const passou = valor > valorRestante
  const falta = roundMoney(valorRestante - valor)
  const metade = roundMoney(valorRestante / 2)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!(valor > 0)) {
      setError('Diz quanto foi.')
      return
    }
    if (passou) return
    try {
      await onSubmit?.({ valor, dataPagamento: data.toISOString(), observacao: observacao.trim() || null })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui anotar o pagamento.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: recebe ? `${nome} te pagou` : `Você pagou ${nome}`,
        texto: `Faltam ${formatCurrency(valorRestante)}`,
        cor: 'verde',
        desenho: <Acerto />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} disabled={passou}>
              Anotar
            </Button>
          </>
        }
      >
        <InputMoney
          label="Quanto foi"
          size="large"
          value={valor}
          onChange={setValor}
          error={passou ? `Passa do que falta, ${formatCurrency(valorRestante)}.` : error || undefined}
          helperText={
            valor > 0
              ? falta > 0
                ? `Ainda vão faltar ${formatCurrency(falta)}.`
                : 'Com isso a dívida fica quitada.'
              : undefined
          }
        />
        <Chips
          aria-label="Valores prontos"
          value={valor}
          onChange={setValor}
          options={[
            { value: valorRestante, label: `Tudo, ${formatCurrency(valorRestante)}` },
            { value: metade, label: `Metade, ${formatCurrency(metade)}` },
          ]}
        />
        <DatePicker label="Quando" value={data} onChange={setData} maxDate={new Date()} />
        <Textarea
          label="Anotação"
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          placeholder="Metade no Pix"
          maxLength={250}
          rows={2}
        />
      </CorpoDaJanela>
    </Modal>
  )
}
