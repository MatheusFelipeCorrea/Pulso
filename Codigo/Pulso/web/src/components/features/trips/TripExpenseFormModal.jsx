import { useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  CircleDollarSign,
  ClipboardList,
  Eye,
  FolderOpen,
  Globe,
  Info,
  Trash2,
  X,
} from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { FormFieldLabel } from '@/design-system/components/forms/FormFieldLabel/FormFieldLabel.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { CurrencyFlag } from '@/components/features/trips/CurrencyFlag.jsx'
import { buildTripExpenseCategorySelectOptions } from '@/utils/tripExpenseCategorySelect.jsx'
import {
  formatTripDetailDate,
  formatTripMoney,
  getExpenseCurrency,
  parseValidRate,
  resolveExpenseFormValue,
} from '@/utils/tripDetailUtils.js'
import { formatTripDestinationDisplay } from '@/utils/tripDestinationDisplay.js'

const DESCRIPTION_MAX = 100

const categoryOptions = buildTripExpenseCategorySelectOptions()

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
  previewTotalLabel = 'Total da viagem com esta pretensão:',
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
    if (moeda === 'BRL') return `≈ ${formatCurrency(value)} (conversão em BRL)`
    if (!rate) return 'Cotação indisponível para converter em R$'
    return `≈ ${formatCurrency(value * rate)} (conversão aproximada em BRL)`
  }, [form.valorEstimado, moeda, rate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    // Pretensão em outra moeda (legado em BRL) sem o valor editado mantém valor e moeda do registro.
    const manterValorOriginal = registroEmOutraMoeda && !valorAlterado

    if (!manterValorOriginal && (!form.valorEstimado || form.valorEstimado <= 0)) {
      setError('Informe um valor estimado maior que zero.')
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
      setError(err.response?.data?.message ?? 'Não foi possível salvar a pretensão.')
    }
  }

  return (
    <Modal isOpen={open} onClose={onClose} size="md" className="trip-expense-modal">
      <form className="trip-expense-form" onSubmit={handleSubmit} noValidate>
        <header className="trip-expense-form__header">
          <div>
            <h2>{isEdit ? 'Editar Pretensão' : 'Nova Pretensão'}</h2>
            <p>Estime um gasto para compor o planejamento da viagem.</p>
          </div>
          <IconButton variant="ghost" size="sm" ariaLabel="Fechar" icon={<X size={18} />} onClick={onClose} />
        </header>

        <div className="trip-expense-form__body">
          {viagem ? (
            <div className="trip-expense-form__context">
              <span>
                <Globe size={14} aria-hidden />
                {formatTripDestinationDisplay(viagem.destino, viagem.destinoMeta)}
              </span>
              <span>
                <CurrencyFlag code={viagem.moeda} size={14} />
                {viagem.moeda}
              </span>
              <span>
                <Calendar size={14} aria-hidden />
                {formatTripDetailDate(viagem.dataPrevista)}
              </span>
            </div>
          ) : null}

          <Select
            label={
              <FormFieldLabel icon={FolderOpen} tone="purple">
                Categoria
              </FormFieldLabel>
            }
            value={form.categoria}
            onChange={(categoria) => setForm((prev) => ({ ...prev, categoria }))}
            options={categoryOptions}
            placeholder="Selecione uma categoria"
            className="trip-expense-form__category-select"
          />

          <InputText
            label={
              <FormFieldLabel icon={ClipboardList} tone="blue">
                Descrição <span className="trip-expense-form__optional">(opcional)</span>
              </FormFieldLabel>
            }
            value={form.descricao}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                descricao: event.target.value.slice(0, DESCRIPTION_MAX),
              }))
            }
            placeholder="Ex: Airbnb 3 noites"
            helperText={`${form.descricao.length}/${DESCRIPTION_MAX}`}
          />

          <InputMoney
            label={
              <FormFieldLabel icon={CircleDollarSign} tone="green">
                Valor estimado ({moeda})
              </FormFieldLabel>
            }
            prefix={currencySymbol(moeda)}
            value={form.valorEstimado}
            onChange={(valorEstimado) => {
              setValorAlterado(true)
              setForm((prev) => ({ ...prev, valorEstimado }))
            }}
            placeholder="0,00"
            helperText={
              <span className="trip-expense-form__conversion">
                <Info size={13} aria-hidden />
                {conversionLabel}
                {registroEmOutraMoeda && !valorAlterado ? (
                  <>
                    {' · '}
                    Registrado como {formatTripMoney(despesa?.valorEstimado, moedaRegistro)}
                  </>
                ) : null}
              </span>
            }
          />

          <div className="trip-expense-form__preview">
            <p className="trip-expense-form__preview-label">
              <Eye size={15} aria-hidden />
              Preview
            </p>
            <span>{previewTotalLabel}</span>
            <strong>{formatTripMoney(previewTotal, moeda)}</strong>
          </div>

          {error ? <p className="trip-expense-form__error">{error}</p> : null}
        </div>

        <footer className="trip-expense-form__footer">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <div className="trip-expense-form__footer-actions">
            {isEdit ? (
              <Button
                type="button"
                variant="ghost"
                className="trip-expense-form__delete-btn"
                leftIcon={<Trash2 size={14} />}
                onClick={() => onDelete?.()}
              >
                Excluir
              </Button>
            ) : null}
            <Button type="submit" variant="primary" loading={submitting}>
              {isEdit ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </footer>
      </form>
    </Modal>
  )
}
