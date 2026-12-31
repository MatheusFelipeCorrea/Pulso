import { useEffect, useState } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { toISODate } from '@/utils/transportUtils.js'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { VtConta } from './VtConta.jsx'
import { falarDiferenca } from './VtHistorico.jsx'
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
      setLocalError('Diz pra quem você vendeu')
      return
    }
    if (valorNominal <= 0 || valorRecebido <= 0) {
      setLocalError('Preenche quanto de vale e quanto te pagaram')
      return
    }
    if (valorNominal > saldoNum + 0.001) {
      setLocalError(`Não dá, seu vale tem ${formatCurrency(saldoNum)}.`)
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

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: 'Vendi passagem',
        texto: saldoNum > 0 ? `Dá pra vender até ${formatCurrency(saldoNum)}.` : 'Seu vale desse mês já acabou.',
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
            <Button type="submit" loading={submitting}>
              Anotar venda
            </Button>
          </>
        }
      >
        <div className="janela__dupla">
          <InputText
            label="Pra quem?"
            value={nomeComprador}
            onChange={(e) => setNomeComprador(e.target.value)}
            placeholder="Nome ou apelido"
            disabled={submitting}
          />
          <DatePicker label="Que dia foi?" value={dataVenda} onChange={setDataVenda} disabled={submitting} />
          <InputMoney label="Quanto de vale?" value={valorNominal} onChange={setValorNominal} disabled={submitting} />
          <InputMoney
            label="Quanto te pagaram?"
            value={valorRecebido}
            onChange={setValorRecebido}
            disabled={submitting}
          />
        </div>
        <VtConta
          itens={[valorRecebido && valorNominal ? `Você recebe ${falarDiferenca(diferenca)}` : 'Recebe em dinheiro']}
          total={valorRecebido}
          sobra={novoSaldo}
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
