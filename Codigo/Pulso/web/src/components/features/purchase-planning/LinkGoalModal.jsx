import { useEffect, useState } from 'react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import {
  faltaNoVinculo,
  semVinculo,
  useMetasAtivas,
  VincularMeta,
  vinculoParaApi,
} from '@/components/features/goals/VincularMeta.jsx'
import { Potes } from '@/components/illustrations/desenhos/Potes.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { capitalizeNomeItem } from '@/utils/purchasePlanningUtils.js'

export function LinkGoalModal({ open, onClose, onSubmit, item, submitting = false }) {
  const metas = useMetasAtivas(open)
  const [vinculo, setVinculo] = useState(semVinculo)
  const [ajustar, setAjustar] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- começa limpo a cada item
    setVinculo(semVinculo(item?.nome ? `Comprar: ${item.nome}` : '', Number(item?.valorEstimado) || 0))
    setAjustar(true)
    setError('')
  }, [open, item])

  if (!item) return null

  const handleSubmit = async (event) => {
    event.preventDefault()
    const falta = faltaNoVinculo(vinculo)
    setError(falta ?? '')
    if (falta) return
    try {
      await onSubmit?.({ ...vinculoParaApi(vinculo, `Comprar: ${item.nome}`), ajustarMetaValor: ajustar })
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui ligar a meta.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: 'Juntar numa meta',
        texto: `${capitalizeNomeItem(item.nome)}, ${formatCurrency(Number(item.valorEstimado))}`,
        cor: 'rosa',
        desenho: <Potes />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              Vincular
            </Button>
          </>
        }
      >
        <VincularMeta metas={metas} valor={vinculo} onChange={setVinculo} />
        {vinculo.metaId && vinculo.metaId !== 'nova' ? (
          <Toggle
            checked={ajustar}
            onChange={setAjustar}
            label="Mudar o valor da meta"
            description={`Ela passa a ser de ${formatCurrency(Number(item.valorEstimado))}, o preço do item.`}
          />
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
