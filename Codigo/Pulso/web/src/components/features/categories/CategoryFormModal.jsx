import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { CategoryIconPicker } from './CategoryIconPicker.jsx'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { CATEGORIA_BENEFICIO_PRESETS } from '@/constants/categoryBeneficioGroups.js'
import { REQUIRED_FIELD_ERROR, isRequiredValueEmpty } from '@/utils/formValidation.js'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import { CaixaAberta } from '@/components/illustrations/desenhos/CaixaAberta.jsx'

const emptyForm = (tipo = 'DESPESA') => ({
  nome: '',
  tipo,
  icone: 'Tag',
  cor: '#7C3AED',
  grupoBeneficio: '',
})

export function CategoryFormModal({
  open,
  onClose,
  onSubmit,
  submitting = false,
  categoria = null,
  tipoPadrao = 'DESPESA',
  icones = [],
  cores = [],
}) {
  const [form, setForm] = useState(() => emptyForm(tipoPadrao))
  const [fieldErrors, setFieldErrors] = useState({})
  const isEdit = Boolean(categoria)
  const isReceita = form.tipo === 'RECEITA'
  const presetEscolhido = CATEGORIA_BENEFICIO_PRESETS.find((p) => p.value === form.grupoBeneficio)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setFieldErrors({})
    if (categoria) {
      setForm({
        nome: categoria.nome ?? '',
        tipo: categoria.tipo ?? 'DESPESA',
        icone: categoria.icone ?? 'Tag',
        cor: categoria.cor ?? '#7C3AED',
        grupoBeneficio: categoria.grupoBeneficio ?? '',
      })
    } else {
      setForm(emptyForm(tipoPadrao))
    }
  }, [open, categoria, tipoPadrao])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isRequiredValueEmpty(form.nome)) {
      setFieldErrors({ nome: REQUIRED_FIELD_ERROR })
      return
    }
    setFieldErrors({})
    const payload = {
      nome: form.nome.trim(),
      tipo: form.tipo,
      icone: form.icone,
      cor: form.cor,
    }

    if (form.tipo === 'DESPESA') {
      payload.grupoBeneficio = form.grupoBeneficio || null
    }

    await onSubmit?.(payload)
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: isEdit ? 'Editar categoria' : 'Nova categoria',
        texto: 'Escolha o ícone e a cor.',
        cor: 'indigo',
        desenho: <CaixaAberta />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} disabled={!form.nome.trim()}>
              {isEdit ? 'Salvar alterações' : 'Criar categoria'}
            </Button>
          </>
        }
      >
        <div className="category-form__nome">
          <Tile cor={form.cor} estilo="cheio" tamanho={64}>
            {resolveBadgeIcon(form.icone, { size: 30 })}
          </Tile>
          <InputText
            label="Nome"
            value={form.nome}
            onChange={(e) => {
              const nome = e.target.value
              setForm((prev) => ({ ...prev, nome }))
              setFieldErrors({})
            }}
            placeholder="Assinaturas, pets, freela"
            required
            error={fieldErrors.nome}
            maxLength={60}
          />
        </div>

        {isEdit ? null : (
          <SegmentedControl
            aria-label="Tipo"
            fullWidth
            value={form.tipo}
            onChange={(tipo) =>
              setForm((prev) => ({ ...prev, tipo, grupoBeneficio: tipo === 'RECEITA' ? '' : prev.grupoBeneficio }))
            }
            options={[
              { value: 'DESPESA', label: 'Despesa', icon: <ArrowUpRight size={18} /> },
              { value: 'RECEITA', label: 'Receita', icon: <ArrowDownLeft size={18} /> },
            ]}
          />
        )}

        <CategoryIconPicker
          icones={icones}
          cores={cores}
          valueIcon={form.icone}
          valueCor={form.cor}
          onChangeIcon={(icone) => setForm((prev) => ({ ...prev, icone }))}
          onChangeCor={(cor) => setForm((prev) => ({ ...prev, cor }))}
        />

        {isReceita ? null : (
          <Pergunta titulo="Pode sair de quais vales?" dica={presetEscolhido?.hint}>
            <Chips
              aria-label="Vales aceitos"
              value={form.grupoBeneficio}
              onChange={(grupoBeneficio) => setForm((prev) => ({ ...prev, grupoBeneficio }))}
              options={CATEGORIA_BENEFICIO_PRESETS.map((p) => ({ value: p.value, label: p.title }))}
            />
          </Pergunta>
        )}
      </CorpoDaJanela>
    </Modal>
  )
}
