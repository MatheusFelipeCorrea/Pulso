import { useEffect, useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, RefreshCw, Trash2 } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { TagsInput } from '@/design-system/components/selects/TagsInput/TagsInput.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { EscolherIcone, EscolherRecurso } from '@/components/tela/Escolhas.jsx'
import { validarRecursoCategoria, validarTransferencia } from '@/utils/transactionValidation.js'
import { REQUIRED_FIELD_ERROR } from '@/utils/formValidation.js'
import { buildRecurrenceRule } from '@/utils/transactionRecurrence.js'
import { sugerirCategoria } from '@/services/transactionService.js'
import {
  tagSuggestions,
  categoriaToSelectOption,
  recursoSelectOptions,
  toSelectOptions,
} from '@/utils/filterOptions.js'
import { CompraFeita } from '@/components/illustrations/desenhos/CompraFeita.jsx'

const SUGESTAO_DEBOUNCE_MS = 400
const SUGESTAO_DESCRICAO_MINIMA = 3

const TIPOS = [
  { value: 'DESPESA', label: 'Despesa', icon: <ArrowUpRight size={18} /> },
  { value: 'RECEITA', label: 'Receita', icon: <ArrowDownLeft size={18} /> },
  { value: 'TRANSFERENCIA', label: 'Transferência', icon: <ArrowLeftRight size={18} /> },
]

const emptyForm = () => ({
  tipo: 'DESPESA',
  valor: 0,
  data: new Date(),
  categoriaId: null,
  descricao: '',
  recurso: null,
  recursoDestino: null,
  tagIds: [],
  tagLabels: [],
  recorrente: false,
  frequencia: 'MENSAL',
  ateQuando: 'SEM_FIM',
  dataFim: null,
})

export function TransactionFormModal({
  open,
  mode = 'create',
  transacao,
  opcoes,
  onClose,
  onSubmit,
  onDelete,
  submitting,
}) {
  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [categoriaAutoSugerida, setCategoriaAutoSugerida] = useState(false)

  const categorias = opcoes?.categorias ?? []
  const tagsCatalog = opcoes?.tags ?? []
  const recursoOptions = recursoSelectOptions(opcoes?.formulario?.recursos)
  const frequenciaOptions = toSelectOptions(opcoes?.formulario?.frequencias)
  const ateQuandoOptions = toSelectOptions(opcoes?.formulario?.ateQuando)

  const isTransferencia = form.tipo === 'TRANSFERENCIA'
  const isEdit = mode === 'edit'
  const isRecorrenteExistente = Boolean(transacao?.recorrente || transacao?.paiId)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setFieldErrors({})
    setCategoriaAutoSugerida(false)

    if (mode === 'edit' && transacao) {
      setForm({
        tipo: transacao.tipo,
        valor: Number(transacao.valor),
        data: new Date(transacao.data),
        categoriaId: transacao.categoria?.id ?? null,
        descricao: transacao.descricao ?? '',
        recurso: transacao.recurso,
        recursoDestino: transacao.recursoDestino ?? null,
        tagIds: transacao.tags?.map((t) => t.id) ?? [],
        tagLabels: transacao.tags?.map((t) => t.nome) ?? [],
        recorrente: transacao.recorrente ?? false,
        frequencia: 'MENSAL',
        ateQuando: 'SEM_FIM',
        dataFim: null,
      })
    } else {
      setForm(emptyForm())
    }
  }, [open, mode, transacao])

  const categoriasFiltradas = useMemo(() => categorias.filter((c) => c.tipo === form.tipo), [categorias, form.tipo])

  const categoriaOptions = categoriasFiltradas.map(categoriaToSelectOption)

  const categoriaSelecionada = categorias.find((c) => c.id === form.categoriaId)
  const tagSuggestionList = tagSuggestions(tagsCatalog)

  const recursoError = useMemo(() => {
    if (!form.categoriaId || !form.recurso) return null
    return validarRecursoCategoria(form.recurso, categoriaSelecionada, form.tipo)
  }, [form.categoriaId, form.recurso, form.tipo, categoriaSelecionada])

  const transferenciaError = useMemo(() => {
    if (!isTransferencia) return null
    return validarTransferencia(form.recurso, form.recursoDestino)
  }, [isTransferencia, form.recurso, form.recursoDestino])

  const recursoOrigemOptions = useMemo(
    () => (isTransferencia ? recursoOptions.filter((o) => o.value !== form.recursoDestino) : recursoOptions),
    [recursoOptions, isTransferencia, form.recursoDestino]
  )
  const recursoDestinoOptions = useMemo(
    () => recursoOptions.filter((o) => o.value !== form.recurso),
    [recursoOptions, form.recurso]
  )

  const updateForm = (patch) => {
    setForm((prev) => {
      const next = { ...prev, ...patch }
      if (patch.tipo && patch.tipo !== prev.tipo) {
        next.categoriaId = null
        next.recursoDestino = null
      }
      return next
    })

    if ('tipo' in patch) {
      setCategoriaAutoSugerida(false)
    }

    const touchedFields = Object.keys(patch)
    if (touchedFields.length > 0) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        touchedFields.forEach((field) => {
          delete next[field]
        })
        return next
      })
    }
  }

  const handleCategoriaChange = (categoriaId) => {
    updateForm({ categoriaId })
    setCategoriaAutoSugerida(false)
  }

  // RF-141 — sugere a categoria com base no histórico de descrições do usuário
  useEffect(() => {
    if (!open || mode !== 'create' || isTransferencia) return
    if (form.categoriaId && !categoriaAutoSugerida) return

    const descricao = form.descricao.trim()
    if (descricao.length < SUGESTAO_DESCRICAO_MINIMA) return

    let cancelado = false
    const timer = setTimeout(async () => {
      try {
        const { categoriaId } = await sugerirCategoria({ tipo: form.tipo, descricao })
        if (!cancelado && categoriaId) {
          setForm((prev) => ({ ...prev, categoriaId }))
          setCategoriaAutoSugerida(true)
        }
      } catch {
        // sugestão é apenas um auxílio; falhas na busca não devem travar o formulário
      }
    }, SUGESTAO_DEBOUNCE_MS)

    return () => {
      cancelado = true
      clearTimeout(timer)
    }
  }, [open, mode, isTransferencia, form.descricao, form.tipo, form.categoriaId, categoriaAutoSugerida])

  const addTagByName = (nome) => {
    const trimmed = nome.trim()
    if (!trimmed) return
    if (form.tagLabels.some((t) => t.toLowerCase() === trimmed.toLowerCase())) return

    const existente = tagsCatalog.find((t) => t.nome.toLowerCase() === trimmed.toLowerCase())
    updateForm({
      tagLabels: [...form.tagLabels, trimmed],
      tagIds: existente ? [...form.tagIds, existente.id] : form.tagIds,
    })
  }

  const removeTag = (nome) => {
    // tagIds e tagLabels não são paralelas (tag nova não tem id): remove pelo id do nome
    const id = [...tagsCatalog, ...(transacao?.tags ?? [])].find((t) => t.nome.toLowerCase() === nome.toLowerCase())?.id
    updateForm({
      tagLabels: form.tagLabels.filter((t) => t !== nome),
      tagIds: form.tagIds.filter((tagId) => tagId !== id),
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const nextFieldErrors = {}
    if (!form.valor || form.valor <= 0) nextFieldErrors.valor = REQUIRED_FIELD_ERROR
    if (!form.data) nextFieldErrors.data = REQUIRED_FIELD_ERROR
    if (!form.recurso) nextFieldErrors.recurso = REQUIRED_FIELD_ERROR

    if (isTransferencia) {
      if (!form.recursoDestino) nextFieldErrors.recursoDestino = REQUIRED_FIELD_ERROR
    } else if (!form.categoriaId) {
      nextFieldErrors.categoriaId = REQUIRED_FIELD_ERROR
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors)
      return
    }

    if (isTransferencia ? transferenciaError : recursoError) return

    setFieldErrors({})
    onSubmit?.({
      tipo: form.tipo,
      categoriaId: isTransferencia ? undefined : form.categoriaId,
      recurso: form.recurso,
      recursoDestino: isTransferencia ? form.recursoDestino : undefined,
      valor: form.valor,
      descricao: form.descricao || undefined,
      data: form.data.toISOString(),
      tags: form.tagIds,
      tagNames: form.tagLabels.filter(
        (nome) => !form.tagIds.some((id) => tagsCatalog.find((t) => t.id === id)?.nome === nome)
      ),
      recorrente: isEdit ? undefined : form.recorrente,
      regraRecorrencia:
        !isEdit && form.recorrente
          ? buildRecurrenceRule({
              frequencia: form.frequencia,
              ateQuando: form.ateQuando,
              dataFim: form.dataFim,
            })
          : undefined,
    })
  }

  const isReceita = form.tipo === 'RECEITA'

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: mode === 'edit' ? 'Editar transação' : 'Nova transação',
        texto: mode === 'edit' ? 'Muda o que precisar.' : 'O que entrou, saiu ou só trocou de lugar.',
        cor: 'roxo',
        desenho: <CompraFeita />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            {isEdit ? (
              <Button
                type="button"
                variant="danger"
                leftIcon={<Trash2 size={16} />}
                onClick={() => onDelete?.(transacao)}
              >
                Excluir
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
            )}
            <Button type="submit" loading={submitting}>
              Salvar
            </Button>
          </>
        }
      >
        <SegmentedControl
          aria-label="Tipo de transação"
          fullWidth
          value={form.tipo}
          onChange={(tipo) => updateForm({ tipo })}
          options={TIPOS}
        />

        <InputMoney
          label="Valor"
          value={form.valor}
          onChange={(v) => updateForm({ valor: v })}
          size="large"
          required
          error={fieldErrors.valor}
        />

        <InputText
          label="Descrição"
          value={form.descricao}
          onChange={(e) => updateForm({ descricao: e.target.value })}
          placeholder="Ex: Almoço no RU"
        />

        {isTransferencia ? null : (
          <Pergunta
            titulo="Categoria"
            erro={fieldErrors.categoriaId}
            dica={
              categoriaAutoSugerida && form.categoriaId ? 'Escolhi pela descrição. Se não for essa, é só trocar.' : null
            }
          >
            <EscolherIcone
              rotulo="Categoria"
              opcoes={categoriaOptions}
              valor={form.categoriaId}
              onChange={handleCategoriaChange}
            />
          </Pergunta>
        )}

        <Pergunta
          titulo={isReceita ? 'Onde entrou?' : 'De onde saiu?'}
          erro={(isTransferencia ? null : recursoError) || fieldErrors.recurso}
        >
          <EscolherRecurso
            rotulo={isReceita ? 'Onde entrou' : 'De onde saiu'}
            opcoes={recursoOrigemOptions}
            valor={form.recurso}
            onChange={(recurso) => updateForm({ recurso })}
            aviso={(recurso) =>
              form.categoriaId ? validarRecursoCategoria(recurso, categoriaSelecionada, form.tipo) : null
            }
          />
        </Pergunta>

        {isTransferencia ? (
          <Pergunta titulo="Pra onde foi?" erro={transferenciaError || fieldErrors.recursoDestino}>
            <EscolherRecurso
              rotulo="Pra onde foi"
              opcoes={recursoDestinoOptions}
              valor={form.recursoDestino}
              onChange={(recursoDestino) => updateForm({ recursoDestino })}
            />
          </Pergunta>
        ) : null}

        <div className="janela__dupla">
          <DatePicker
            label="Data"
            value={form.data}
            onChange={(d) => updateForm({ data: d })}
            required
            error={fieldErrors.data}
          />
          <TagsInput
            label="Tags"
            tags={form.tagLabels}
            onAdd={addTagByName}
            onRemove={removeTag}
            suggestions={tagSuggestionList}
            placeholder="faculdade, almoço..."
          />
        </div>

        {/* BUG-07 (PULSO-TASK-187): a API não altera recorrência no PATCH; na edição a
            escolha não aparece e só informamos quando a transação é de uma série. */}
        {isEdit ? (
          isRecorrenteExistente ? (
            <p className="tx-serie" data-testid="tx-form-recurring-hint">
              <RefreshCw size={17} aria-hidden="true" />
              Essa se repete. Pra mudar a repetição, exclua e lance de novo.
            </p>
          ) : null
        ) : (
          <Toggle
            checked={form.recorrente}
            onChange={(recorrente) => updateForm({ recorrente })}
            label="Repetir automaticamente"
          />
        )}

        {!isEdit && form.recorrente ? (
          <>
            <Pergunta titulo="De quanto em quanto tempo?">
              <Chips
                aria-label="Frequência"
                options={frequenciaOptions}
                value={form.frequencia}
                onChange={(frequencia) => updateForm({ frequencia })}
              />
            </Pergunta>
            <Pergunta titulo="Até quando?">
              <Chips
                aria-label="Até quando"
                options={ateQuandoOptions}
                value={form.ateQuando}
                onChange={(ateQuando) => updateForm({ ateQuando })}
              />
            </Pergunta>
            {form.ateQuando === 'DATA' ? (
              <DatePicker label="Data final" value={form.dataFim} onChange={(d) => updateForm({ dataFim: d })} />
            ) : null}
          </>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
