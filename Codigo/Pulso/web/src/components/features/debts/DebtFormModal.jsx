import { useEffect, useState } from 'react'
import { addDays, isSameDay } from 'date-fns'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Textarea } from '@/design-system/components/inputs/Textarea/Textarea.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { MaoDinheiro } from '@/components/illustrations/desenhos/MaoDinheiro.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { getDebtSummaryText } from '@/utils/debtStatusUtils.js'
import { formatPersonName } from '@/utils/personName.js'

const NINGUEM = []
const PRAZOS = [
  { value: null, label: 'Sem pressa' },
  { value: 7, label: 'Uma semana' },
  { value: 15, label: '15 dias' },
  { value: 30, label: '30 dias' },
  { value: 90, label: '90 dias' },
]

const emptyForm = () => ({
  direcao: 'ME_DEVEM',
  nomePessoa: '',
  valor: 0,
  dataEmprestimo: new Date(),
  prazoDevolucao: null,
  observacao: '',
})

export function DebtFormModal({ open, onClose, onSubmit, submitting = false, divida = null, conhecidos = NINGUEM }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const isEdit = Boolean(divida)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setError('')
    if (divida) {
      setForm({
        direcao: divida.direcao,
        nomePessoa: divida.nomePessoa ?? '',
        valor: Number(divida.valor) || 0,
        dataEmprestimo: new Date(divida.dataEmprestimo),
        prazoDevolucao: divida.prazoDevolucao ? new Date(divida.prazoDevolucao) : null,
        observacao: divida.observacao ?? '',
      })
    } else {
      setForm(emptyForm())
    }
  }, [open, divida])

  const sugestoes = conhecidos.filter((nome) => nome !== form.nomePessoa).slice(0, 6)
  const mudar = (campos) => setForm((f) => ({ ...f, ...campos }))
  const recebe = form.direcao === 'ME_DEVEM'
  const resumo = getDebtSummaryText(form)
  const prazoPronto = form.prazoDevolucao
    ? PRAZOS.find((p) => p.value !== null && isSameDay(addDays(new Date(), p.value), form.prazoDevolucao))?.value
    : null

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.nomePessoa.trim()) {
      setError('Diz o nome da pessoa.')
      return
    }
    if (!form.valor || form.valor <= 0) {
      setError('Diz quanto foi.')
      return
    }

    const payload = {
      nomePessoa: formatPersonName(form.nomePessoa),
      valor: form.valor,
      dataEmprestimo: form.dataEmprestimo.toISOString(),
      prazoDevolucao: form.prazoDevolucao ? form.prazoDevolucao.toISOString() : null,
      observacao: form.observacao.trim() || null,
      direcao: form.direcao,
    }

    try {
      await onSubmit?.(payload)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: isEdit ? 'Editar empréstimo' : 'Novo empréstimo',
        texto: 'Eu te lembro quando o prazo chegar.',
        cor: 'verde',
        desenho: <MaoDinheiro />,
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
              {isEdit ? 'Salvar alterações' : 'Anotar'}
            </Button>
          </>
        }
      >
        <SegmentedControl
          fullWidth
          aria-label="Quem emprestou"
          value={form.direcao}
          onChange={(direcao) => mudar({ direcao })}
          options={[
            { value: 'ME_DEVEM', label: 'Emprestei' },
            { value: 'EU_DEVO', label: 'Peguei emprestado' },
          ]}
        />
        <InputMoney label="Quanto" size="large" value={form.valor} onChange={(valor) => mudar({ valor })} />
        <Pergunta>
          <InputText
            label={recebe ? 'Pra quem?' : 'De quem?'}
            value={form.nomePessoa}
            onChange={(e) => mudar({ nomePessoa: e.target.value })}
            onBlur={() => mudar({ nomePessoa: formatPersonName(form.nomePessoa) })}
            placeholder="Nome da pessoa"
            maxLength={120}
          />
          {sugestoes.length && !isEdit ? (
            <Chips
              aria-label="Pessoas que já apareceram aqui"
              value={form.nomePessoa}
              onChange={(nomePessoa) => mudar({ nomePessoa })}
              options={sugestoes.map((nome) => ({ value: nome, label: nome }))}
            />
          ) : null}
        </Pergunta>
        <Pergunta titulo="Pra devolver quando?">
          <Chips
            aria-label="Prazo"
            value={prazoPronto}
            onChange={(dias) => mudar({ prazoDevolucao: dias === null ? null : addDays(new Date(), dias) })}
            options={PRAZOS}
          />
          {form.prazoDevolucao ? (
            <DatePicker
              aria-label="Dia de devolver"
              value={form.prazoDevolucao}
              onChange={(prazoDevolucao) => mudar({ prazoDevolucao })}
              minDate={form.dataEmprestimo}
            />
          ) : null}
        </Pergunta>
        <DatePicker
          label="Emprestado em"
          value={form.dataEmprestimo}
          onChange={(dataEmprestimo) => mudar({ dataEmprestimo })}
          maxDate={new Date()}
        />
        <Textarea
          label="Anotação"
          value={form.observacao}
          onChange={(e) => mudar({ observacao: e.target.value })}
          placeholder="Conserto da bike"
          maxLength={250}
          rows={2}
        />
        {form.valor > 0 && form.nomePessoa.trim() ? (
          <p className="gasto-total" aria-live="polite">
            {resumo.linha}
            <strong>{resumo.sublinha}</strong>
          </p>
        ) : null}
        {error ? (
          <p className="pergunta__erro" role="alert">
            {error}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
