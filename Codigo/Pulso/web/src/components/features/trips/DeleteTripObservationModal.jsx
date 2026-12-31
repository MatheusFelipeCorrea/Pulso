import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { deleteTripObservationMessage } from '@/utils/confirmDeleteMessages.js'

export function DeleteTripObservationModal({ open, onClose, onConfirm, observacao, loading }) {
  if (!observacao) return null

  return (
    <ConfirmModal
      isOpen={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Excluir anotação?"
      message={deleteTripObservationMessage(observacao.titulo ?? 'Anotação')}
      confirmLabel="Excluir"
      cancelLabel="Cancelar"
      tone="danger"
      loading={loading}
    />
  )
}
