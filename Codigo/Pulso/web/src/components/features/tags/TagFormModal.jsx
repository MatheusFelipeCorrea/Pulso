import { useEffect, useState } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { REQUIRED_FIELD_ERROR, isRequiredValueEmpty } from '@/utils/formValidation.js'
import { Caderno } from '@/components/illustrations/desenhos/Caderno.jsx'

export function TagFormModal({ open, onClose, onSubmit, submitting = false, tag = null }) {
  const [nome, setNome] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const isEdit = Boolean(tag)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setFieldErrors({})
    setNome(tag?.nome ?? '')
  }, [open, tag])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isRequiredValueEmpty(nome)) {
      setFieldErrors({ nome: REQUIRED_FIELD_ERROR })
      return
    }
    setFieldErrors({})
    await onSubmit?.({ nome: nome.trim() })
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: isEdit ? 'Editar tag' : 'Nova tag',
        texto: 'Pra filtrar e agrupar suas transações.',
        cor: 'ciano',
        desenho: <Caderno />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} disabled={!nome.trim()}>
              {isEdit ? 'Salvar alterações' : 'Criar tag'}
            </Button>
          </>
        }
      >
        <InputText
          label="Nome"
          value={nome}
          onChange={(e) => {
            setNome(e.target.value)
            setFieldErrors({})
          }}
          placeholder="Viagem, assinaturas, mercado"
          required
          error={fieldErrors.nome}
          maxLength={40}
          autoFocus
        />
      </CorpoDaJanela>
    </Modal>
  )
}
