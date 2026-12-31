import { useEffect, useState } from 'react'
import { addDays, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { InputNumber } from '@/design-system/components/inputs/InputNumber/InputNumber.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Sino } from '@/components/illustrations/desenhos/Sino.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import * as calendarService from '@/services/calendarService.js'
import { toDateOnly } from '@/utils/dateOnly.js'
import { formatPersonName } from '@/utils/personName.js'

const QUANDO = [
  { value: 0, label: 'Hoje' },
  { value: 1, label: 'Amanhã' },
  { value: 3, label: 'Em 3 dias' },
  { value: 7, label: 'Em uma semana' },
]

const juntar = new Intl.ListFormat('pt-BR')
const NINGUEM = []

export function ExpenseSplitReminderModal({
  open,
  onClose,
  onSubmit,
  submitting = false,
  divisao,
  participantesPendentes = NINGUEM,
}) {
  const [quem, setQuem] = useState([])
  const [data, setData] = useState(() => addDays(new Date(), 1))
  const [repetir, setRepetir] = useState(false)
  const [cada, setCada] = useState(3)
  const [noGoogle, setNoGoogle] = useState(false)
  const [googleLigado, setGoogleLigado] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- começa limpo a cada divisão
    setQuem(participantesPendentes.map((p) => p.id))
    setData(addDays(new Date(), 1))
    setRepetir(false)
    setCada(3)
    setNoGoogle(false)
    setError('')
    calendarService
      .obterStatusGoogle()
      .then((status) => setGoogleLigado(Boolean(status?.conectado)))
      .catch(() => setGoogleLigado(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir
  }, [open])

  if (!divisao) return null

  const escolhidos = participantesPendentes.filter((p) => quem.includes(p.id))
  const total = escolhidos.reduce((s, p) => s + Number(p.valor), 0)
  const pronto = QUANDO.find((q) => toDateOnly(addDays(new Date(), q.value)) === toDateOnly(data))?.value

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!escolhidos.length) return
    setError('')
    try {
      await onSubmit?.({
        participanteIds: escolhidos.map((p) => p.id),
        dataVencimento: toDateOnly(data),
        repetirCadaDias: repetir ? Number(cada) : null,
        sincronizarGoogle: googleLigado && noGoogle,
      })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui criar o lembrete.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{ titulo: 'Lembrar de cobrar', texto: divisao.titulo, cor: 'ambar', desenho: <Sino /> }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} disabled={!escolhidos.length}>
              Me lembrar
            </Button>
          </>
        }
      >
        <Pergunta titulo="Cobrar quem?">
          <Chips
            multiple
            aria-label="Cobrar quem"
            value={quem}
            onChange={setQuem}
            options={participantesPendentes.map((p) => ({
              value: p.id,
              label: `${formatPersonName(p.nome)}, ${formatCurrency(p.valor)}`,
            }))}
          />
        </Pergunta>
        <Pergunta titulo="Quando?">
          <Chips
            aria-label="Quando"
            value={pronto}
            onChange={(d) => setData(addDays(new Date(), d))}
            options={QUANDO}
          />
          <DatePicker aria-label="Outro dia" value={data} onChange={setData} minDate={new Date()} />
        </Pergunta>
        <Toggle checked={repetir} onChange={setRepetir} label="Repetir" description="Até a pessoa pagar." />
        {repetir ? (
          <InputNumber label="De quantos em quantos dias" value={cada} onChange={setCada} min={1} max={60} />
        ) : null}
        <Toggle
          checked={googleLigado && noGoogle}
          disabled={!googleLigado}
          onChange={setNoGoogle}
          label="Pôr no Google Agenda"
          description={googleLigado ? 'Vira um evento no dia.' : 'Liga o Google Agenda no Calendário primeiro.'}
        />
        <p className="gasto-total" aria-live="polite">
          {escolhidos.length ? (
            <>
              {format(data, "EEEE, d 'de' MMMM", { locale: ptBR })} eu te lembro de cobrar{' '}
              {juntar.format(escolhidos.map((p) => formatPersonName(p.nome)))}
              <strong>{formatCurrency(total)}</strong>
            </>
          ) : (
            'Escolhe pelo menos uma pessoa.'
          )}
        </p>
        {error ? (
          <p className="pergunta__erro" role="alert">
            {error}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
