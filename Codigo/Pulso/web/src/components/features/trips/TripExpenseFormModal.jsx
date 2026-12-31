import { useEffect, useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Mala } from '@/components/illustrations/desenhos/Mala.jsx'
import { EscolherIcone } from '@/components/tela/Escolhas.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { formatTripDestinationDisplay } from '@/utils/tripDestinationDisplay.js'
import {
  formatTripMoney,
  getExpenseCurrency,
  parseValidRate,
  resolveExpenseFormValue,
} from '@/utils/tripDetailUtils.js'
import {
  getTripExpenseCategoryColor,
  getTripExpenseCategoryIcon,
  TRIP_EXPENSE_CATEGORIES,
} from '@/utils/tripExpenseCategories.js'
import { diaPorExtenso } from './falasDaViagem.js'

const DESCRIPTION_MAX = 100

const TIPOS = TRIP_EXPENSE_CATEGORIES.map(({ key, label }) => {
  const Icone = getTripExpenseCategoryIcon(key)
  return { value: key, label, cor: getTripExpenseCategoryColor(key), icon: <Icone size={20} /> }
})

const emptyForm = () => ({
  categoria: 'TRANSPORTE',
  descricao: '',
  valorEstimado: 0,
})

function currencySymbol(code) {
  try {
    return (
      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: code })
        .formatToParts(0)
        .find((part) => part.type === 'currency')?.value ?? code
    )
  } catch {
    return code
  }
}

export function TripExpenseFormModal({
  open,
  onClose,
  onSubmit,
  onDelete,
  viagem = null,
  despesa = null,
  totalAtual = 0,
  previewTotalLabel = 'A viagem fica em',
  // PULSO-TASK-215 (PRD-11): moeda em que o valor é digitado (viagem pessoal = moeda da viagem;
  // viagem de grupo segue em BRL) e cotação (R$ por 1 unidade) para a conversão aproximada.
  valueCurrency = 'BRL',
  rateBid = null,
  submitting = false,
}) {
  const [form, setForm] = useState(emptyForm)
  const [valorAlterado, setValorAlterado] = useState(false)
  const [error, setError] = useState('')
  const isEdit = Boolean(despesa)
  const moeda = String(valueCurrency || 'BRL').toUpperCase()
  const rate = moeda === 'BRL' ? 1 : parseValidRate(rateBid)
  const moedaRegistro = despesa ? getExpenseCurrency(despesa) : moeda
  const registroEmOutraMoeda = isEdit && moedaRegistro !== moeda
  const valorOriginal = useMemo(
    () => (despesa ? resolveExpenseFormValue(despesa, moeda, rateBid) : 0),
    [despesa, moeda, rateBid]
  )

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setError('')
    setValorAlterado(false)
    if (despesa) {
      setForm({
        categoria: despesa.categoria ?? 'TRANSPORTE',
        descricao: despesa.descricao ?? '',
        // valorEstimado: Number(despesa.valorEstimado) || 0,
        valorEstimado: valorOriginal ?? 0,
      })
    } else {
      setForm(emptyForm())
    }
  }, [open, despesa, valorOriginal])

  const previewTotal = useMemo(() => {
    if (totalAtual === null || totalAtual === undefined || totalAtual === '') return null
    const current = Number(totalAtual)
    if (!Number.isFinite(current)) return null
    const value = Number(form.valorEstimado) || 0
    // const previous = isEdit ? Number(despesa?.valorEstimado) || 0 : 0
    const previous = isEdit ? Number(valorOriginal) || 0 : 0
    return current - previous + value
  }, [totalAtual, form.valorEstimado, isEdit, valorOriginal])

  const conversionLabel = useMemo(() => {
    const value = Number(form.valorEstimado) || 0
    if (moeda === 'BRL') return ''
    if (!rate) return 'Sem cotação agora pra converter em reais.'
    return `Uns ${formatCurrency(value * rate)} hoje.`
  }, [form.valorEstimado, moeda, rate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    // Pretensão em outra moeda (legado em BRL) sem o valor editado mantém valor e moeda do registro.
    const manterValorOriginal = registroEmOutraMoeda && !valorAlterado

    if (!manterValorOriginal && (!form.valorEstimado || form.valorEstimado <= 0)) {
      setError('Diz mais ou menos quanto vai gastar.')
      return
    }

    const payload = {
      categoria: form.categoria,
      descricao: form.descricao.trim().slice(0, DESCRIPTION_MAX) || null,
    }
    if (!manterValorOriginal) payload.valorEstimado = form.valorEstimado

    try {
      await onSubmit?.(payload)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar o gasto.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: isEdit ? 'Editar gasto previsto' : 'Novo gasto previsto',
        texto: viagem
          ? `${formatTripDestinationDisplay(viagem.destino, viagem.destinoMeta)}, ${diaPorExtenso(viagem.dataPrevista)}`
          : 'Quanto você imagina gastar.',
        cor: 'verde',
        desenho: <Mala />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            {isEdit ? (
              <Button type="button" variant="ghost" leftIcon={<Trash2 size={18} />} onClick={() => onDelete?.()}>
                Excluir
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              {isEdit ? 'Salvar' : 'Adicionar'}
            </Button>
          </>
        }
      >
        <InputMoney
          label={`Valor estimado (${moeda})`}
          size="large"
          prefix={currencySymbol(moeda)}
          value={form.valorEstimado}
          onChange={(valorEstimado) => {
            setValorAlterado(true)
            setForm((prev) => ({ ...prev, valorEstimado }))
          }}
          helperText={
            <>
              {conversionLabel}
              {registroEmOutraMoeda && !valorAlterado
                ? ` Registrado como ${formatTripMoney(despesa?.valorEstimado, moedaRegistro)}.`
                : ''}
            </>
          }
        />
        <Pergunta titulo="Com o quê?">
          <EscolherIcone
            rotulo="Tipo de gasto"
            valor={form.categoria}
            onChange={(categoria) => setForm((prev) => ({ ...prev, categoria }))}
            opcoes={TIPOS}
          />
        </Pergunta>
        <InputText
          label="Descrição"
          value={form.descricao}
          maxLength={DESCRIPTION_MAX}
          onChange={(event) => setForm((prev) => ({ ...prev, descricao: event.target.value }))}
          placeholder="Hotel, 3 noites"
        />
        {previewTotal === null ? null : (
          <p className="gasto-total" aria-live="polite">
            {previewTotalLabel}
            <strong>{formatTripMoney(previewTotal, moeda)}</strong>
          </p>
        )}
        {error ? (
          <p className="pergunta__erro" role="alert">
            {error}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
