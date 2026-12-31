import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Textarea } from '@/design-system/components/inputs/Textarea/Textarea.jsx'
import { Checkbox } from '@/design-system/components/forms/Checkbox/Checkbox.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { inferObservationTipo } from '@/utils/tripObservationTypes.js'
import { isHttpUrl } from '@/utils/safeExternalUrl.js'
import { REQUIRED_FIELD_ERROR, isRequiredValueEmpty } from '@/utils/formValidation.js'
import { formatTripDestinationDisplay } from '@/utils/tripDestinationDisplay.js'
import { Caderno } from '@/components/illustrations/desenhos/Caderno.jsx'

const CONTENT_MAX = 1000
const TITLE_MAX = 120

const createChecklistItem = (texto = '') => ({
  id: crypto.randomUUID(),
  texto,
  concluido: false,
})

const emptyForm = () => ({
  titulo: '',
  conteudo: '',
  linkUrl: '',
  checklist: [],
})

export function TripObservationFormModal({
  open,
  onClose,
  onSubmit,
  onDelete,
  viagem = null,
  observacao = null,
  submitting = false,
}) {
  const [form, setForm] = useState(emptyForm)
  const [newItemText, setNewItemText] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const isEdit = Boolean(observacao)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setError('')
    setFieldErrors({})
    setNewItemText('')

    if (observacao) {
      setForm({
        titulo: observacao.titulo ?? '',
        conteudo: observacao.conteudo ?? '',
        linkUrl: observacao.linkUrl ?? '',
        checklist: (observacao.checklist ?? []).map((item) => ({
          id: item.id ?? crypto.randomUUID(),
          texto: item.texto ?? '',
          concluido: Boolean(item.concluido),
        })),
      })
    } else {
      setForm(emptyForm())
    }
  }, [open, observacao])

  const addChecklistItem = () => {
    const texto = newItemText.trim()
    if (!texto) return

    setForm((prev) => ({
      ...prev,
      checklist: [...prev.checklist, createChecklistItem(texto.slice(0, 200))],
    }))
    setNewItemText('')
  }

  const removeChecklistItem = (itemId) => {
    setForm((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((item) => item.id !== itemId),
    }))
  }

  const toggleChecklistItem = (itemId, concluido) => {
    setForm((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) => (item.id === itemId ? { ...item, concluido } : item)),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const titulo = form.titulo.trim()
    const nextFieldErrors = {}

    if (isRequiredValueEmpty(titulo)) {
      nextFieldErrors.titulo = REQUIRED_FIELD_ERROR
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors)
      return
    }

    setFieldErrors({})

    const linkUrl = form.linkUrl.trim()
    // PULSO-TASK-176 (SEC-13): `new URL` aceitava qualquer esquema (ex.: javascript:).
    if (linkUrl && !isHttpUrl(linkUrl)) {
      setError('O link precisa começar com http:// ou https://.')
      return
    }

    const checklist = form.checklist
      .map((item) => ({
        id: item.id,
        texto: item.texto.trim(),
        concluido: item.concluido,
      }))
      .filter((item) => item.texto)

    try {
      await onSubmit?.({
        titulo: titulo.slice(0, TITLE_MAX),
        conteudo: form.conteudo.trim().slice(0, CONTENT_MAX) || null,
        tipo: inferObservationTipo({ checklist, linkUrl }) ?? 'GERAL',
        linkUrl: linkUrl || null,
        checklist,
      })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar a anotação.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: isEdit ? 'Editar anotação' : 'Nova anotação',
        texto: viagem ? formatTripDestinationDisplay(viagem.destino, viagem.destinoMeta) : undefined,
        cor: 'ambar',
        desenho: <Caderno />,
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
              Salvar
            </Button>
          </>
        }
      >
        <InputText
          label="Título"
          value={form.titulo}
          maxLength={TITLE_MAX}
          onChange={(event) => {
            setForm((prev) => ({ ...prev, titulo: event.target.value }))
            setFieldErrors({})
          }}
          placeholder="Documentos"
          error={fieldErrors.titulo}
        />
        <Textarea
          label="Anotação"
          value={form.conteudo}
          onChange={(event) => setForm((prev) => ({ ...prev, conteudo: event.target.value }))}
          placeholder="Passaporte vale até março"
          maxLength={CONTENT_MAX}
          rows={3}
        />
        <Pergunta titulo="Lista pra marcar">
          {form.checklist.length ? (
            <ul className="lista-marcar">
              {form.checklist.map((item) => (
                <li key={item.id}>
                  <Checkbox
                    checked={item.concluido}
                    onChange={(concluido) => toggleChecklistItem(item.id, concluido)}
                    label={item.texto}
                  />
                  <IconButton
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Tirar ${item.texto}`}
                    icon={<Trash2 size={17} />}
                    onClick={() => removeChecklistItem(item.id)}
                  />
                </li>
              ))}
            </ul>
          ) : null}
          <div className="lista-marcar__nova">
            <InputText
              aria-label="Item novo da lista"
              value={newItemText}
              maxLength={200}
              onChange={(event) => setNewItemText(event.target.value)}
              placeholder="Casaco"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addChecklistItem()
                }
              }}
            />
            <Button type="button" variant="secondary" leftIcon={<Plus size={18} />} onClick={addChecklistItem}>
              Pôr na lista
            </Button>
          </div>
        </Pergunta>
        <InputText
          label="Link"
          value={form.linkUrl}
          onChange={(event) => setForm((prev) => ({ ...prev, linkUrl: event.target.value }))}
          placeholder="https://"
          type="url"
        />
        {error ? (
          <p className="pergunta__erro" role="alert">
            {error}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
