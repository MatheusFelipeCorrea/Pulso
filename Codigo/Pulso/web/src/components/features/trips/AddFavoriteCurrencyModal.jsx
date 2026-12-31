import { useEffect, useMemo, useState } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { CurrencySearchPicker } from '@/components/features/trips/CurrencySearchPicker.jsx'
import { Mundo } from '@/components/illustrations/desenhos/Mundo.jsx'

export function AddFavoriteCurrencyModal({
  open,
  onClose,
  onSubmit,
  catalog = [],
  favoritas = [],
  submitting = false,
}) {
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')

  const favoritasSet = useMemo(
    () => new Set(favoritas.map((item) => item.code)),
    [favoritas]
  )

  const availableCount = useMemo(
    () => catalog.filter((item) => !favoritasSet.has(item.code)).length,
    [catalog, favoritasSet]
  )

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setError('')
    const first = catalog.find((item) => !favoritasSet.has(item.code))
    setCodigo(first?.code ?? '')
  }, [open, catalog, favoritasSet])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!codigo) {
      setError('Selecione uma moeda para adicionar.')
      return
    }

    try {
      await onSubmit?.(codigo)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não foi possível adicionar a moeda.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      className="trip-favorite-modal"
      capa={{
        titulo: 'Adicionar moeda favorita',
        texto: 'Pra acompanhar a cotação.',
        cor: 'ciano',
        desenho: <Mundo />,
      }}
    >
      <form className="janela" onSubmit={handleSubmit} noValidate>
        <div className="janela__corpo">
          {availableCount === 0 ? (
            <p className="trip-favorite-form__empty">
              Todas as moedas disponíveis já estão nos seus favoritos.
            </p>
          ) : (
            <CurrencySearchPicker
              catalog={catalog}
              value={codigo}
              onChange={setCodigo}
              filterItems={(item) => !favoritasSet.has(item.code)}
              label="Moeda"
            />
          )}

          {error ? <p className="trip-favorite-form__error">{error}</p> : null}
        </div>

        <footer className="janela__rodape">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={submitting}
            disabled={!availableCount}
          >
            Adicionar favorita
          </Button>
        </footer>
      </form>
    </Modal>
  )
}
