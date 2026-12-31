import { useEffect, useMemo, useState } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { TimePicker } from '@/design-system/components/pickers/TimePicker/TimePicker.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { EscolherIcone } from '@/components/tela/Escolhas.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { REQUIRED_FIELD_ERROR, isRequiredValueEmpty } from '@/utils/formValidation.js'
import {
  buildReminderCategorySelectOptions,
  getReminderCategoryMeta,
  ReminderCategoryIcon,
} from '@/utils/reminderCategories.jsx'
import { Calendario } from '@/components/illustrations/desenhos/Calendario.jsx'

const ANTECEDENCIA_OPTIONS = [
  { value: 'NO_DIA', label: 'No dia' },
  { value: 'UM_DIA', label: '1 dia antes' },
  { value: 'TRES_DIAS', label: '3 dias antes' },
  { value: 'CINCO_DIAS', label: '5 dias antes' },
  { value: 'UMA_SEMANA', label: '1 semana antes' },
]

const emptyForm = (defaultDate = new Date(), googleConnected = false) => ({
  titulo: '',
  valor: 0,
  dataVencimento: defaultDate,
  horaLembrete: '10:00',
  antecedencia: 'UM_DIA',
  categoria: 'FATURA_CARTAO',
  sincronizarGoogle: googleConnected,
  repetirMensal: false,
  diaRecorrencia: Math.min(28, defaultDate.getDate()),
})

const DIAS = Array.from({ length: 28 }, (_, i) => i + 1)
/** As mais usadas viram desenho; o resto fica na lista. */
const ATALHOS = [
  'LUZ',
  'AGUA',
  'ALUGUEL',
  'INTERNET',
  'FATURA_CARTAO',
  'STREAMING',
  'ACADEMIA',
  'CURSO',
  'IMPOSTO',
  'ANIVERSARIO',
  'COMPROMISSO',
  'OUTRO',
]

export function ReminderFormModal({
  open,
  onClose,
  onSubmit,
  submitting = false,
  lembrete = null,
  defaultDate = new Date(),
  googleConnected = false,
}) {
  const [form, setForm] = useState(() => emptyForm(defaultDate))
  const [fieldErrors, setFieldErrors] = useState({})
  const isEdit = Boolean(lembrete)

  const categoriaOptions = useMemo(() => buildReminderCategorySelectOptions(), [])
  const atalhos = useMemo(
    () =>
      ATALHOS.map((value) => {
        const { label, color } = getReminderCategoryMeta(value)
        return { value, label, iconColor: color, icon: <ReminderCategoryIcon categoria={value} size={19} /> }
      }),
    []
  )
  const mudar = (parte) => {
    setForm((prev) => ({ ...prev, ...parte }))
    setFieldErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([campo]) => !(campo in parte))))
  }

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setFieldErrors({})
    if (lembrete) {
      const vencimento = new Date(lembrete.dataVencimento)
      setForm({
        titulo: lembrete.titulo ?? '',
        valor: lembrete.valor != null ? Number(lembrete.valor) : 0,
        dataVencimento: vencimento,
        horaLembrete: lembrete.horaLembrete ?? '10:00',
        antecedencia: lembrete.antecedencia ?? 'UM_DIA',
        categoria: lembrete.categoria ?? 'OUTRO',
        sincronizarGoogle: Boolean(lembrete.sincronizado),
        repetirMensal: Boolean(lembrete.repetirMensal),
        diaRecorrencia: lembrete.diaRecorrencia ?? Math.min(28, vencimento.getDate()),
      })
    } else {
      setForm(emptyForm(defaultDate, googleConnected))
    }
  }, [open, lembrete, defaultDate, googleConnected])

  const handleCategoriaChange = (value) => {
    if (String(value).startsWith('__group_')) return
    setForm((prev) => ({ ...prev, categoria: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextFieldErrors = {}
    if (isRequiredValueEmpty(form.titulo)) {
      nextFieldErrors.titulo = REQUIRED_FIELD_ERROR
    }
    if (!form.dataVencimento) {
      nextFieldErrors.dataVencimento = REQUIRED_FIELD_ERROR
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors)
      return
    }

    setFieldErrors({})
    await onSubmit?.({
      titulo: form.titulo.trim(),
      valor: form.valor > 0 ? form.valor : null,
      dataVencimento: form.dataVencimento.toISOString(),
      horaLembrete: form.horaLembrete,
      antecedencia: form.antecedencia,
      categoria: form.categoria,
      sincronizarGoogle: googleConnected ? form.sincronizarGoogle : false,
      repetirMensal: form.repetirMensal,
      diaRecorrencia: form.repetirMensal ? form.diaRecorrencia : undefined,
    })
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: isEdit ? 'Editar lembrete' : 'Novo lembrete',
        texto: 'Pra não esquecer o que importa.',
        cor: 'rosa',
        desenho: <Calendario />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} disabled={!form.titulo.trim()}>
              {isEdit ? 'Salvar alterações' : 'Criar lembrete'}
            </Button>
          </>
        }
      >
        <Pergunta titulo="O que é?">
          <EscolherIcone
            rotulo="Tipo do lembrete"
            opcoes={atalhos}
            valor={form.categoria}
            onChange={handleCategoriaChange}
          />
          <Select
            aria-label="Outro tipo"
            value={form.categoria}
            onChange={handleCategoriaChange}
            options={categoriaOptions}
            placeholder="Outro tipo"
          />
        </Pergunta>

        <InputText
          label="Título"
          value={form.titulo}
          onChange={(e) => mudar({ titulo: e.target.value })}
          placeholder={getReminderCategoryMeta(form.categoria).label}
          required
          error={fieldErrors.titulo}
        />

        <InputMoney label="Valor, se tiver" size="large" value={form.valor} onChange={(valor) => mudar({ valor })} />

        <div className="janela__dupla">
          <DatePicker
            label="Quando vence?"
            value={form.dataVencimento}
            onChange={(data) => mudar({ dataVencimento: data, diaRecorrencia: Math.min(28, data.getDate()) })}
            required
            error={fieldErrors.dataVencimento}
          />
          <TimePicker
            label="Que horas te aviso?"
            value={form.horaLembrete}
            onChange={(horaLembrete) => mudar({ horaLembrete })}
          />
        </div>

        <Pergunta titulo="Quanto tempo antes?">
          <Chips
            aria-label="Antecedência"
            value={form.antecedencia}
            onChange={(antecedencia) => mudar({ antecedencia })}
            options={ANTECEDENCIA_OPTIONS}
          />
        </Pergunta>

        <Toggle
          label="Repetir todo mês"
          checked={form.repetirMensal}
          onChange={(repetirMensal) => mudar({ repetirMensal })}
        />
        {form.repetirMensal ? (
          <Pergunta titulo="Em que dia?" dica={`Crio um novo todo dia ${form.diaRecorrencia}.`}>
            <div className="cal-dias-do-mes" role="group" aria-label="Dia da repetição">
              {DIAS.map((dia) => (
                <button
                  key={dia}
                  type="button"
                  aria-pressed={form.diaRecorrencia === dia}
                  onClick={() => mudar({ diaRecorrencia: dia })}
                >
                  {dia}
                </button>
              ))}
            </div>
          </Pergunta>
        ) : null}

        <Toggle
          label="Mandar pro Google Agenda"
          description={
            googleConnected ? 'Vai pro calendário Pulso.' : 'Conecta o Google no topo do calendário pra poder ligar.'
          }
          checked={googleConnected && form.sincronizarGoogle}
          disabled={!googleConnected || submitting}
          onChange={(sincronizarGoogle) => mudar({ sincronizarGoogle })}
        />
      </CorpoDaJanela>
    </Modal>
  )
}
