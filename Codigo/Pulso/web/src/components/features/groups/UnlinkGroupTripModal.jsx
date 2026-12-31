import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'

export function UnlinkGroupTripModal({ open, onClose, onConfirm, viagem, loading }) {
  if (!viagem) return null

  return (
    <ConfirmModal
      isOpen={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Tirar a viagem do grupo?"
      message={`${viagem.destino} sai do grupo, e os gastos que cada um colocou são apagados. Não dá pra desfazer.`}
      confirmLabel="Desvincular"
      cancelLabel="Cancelar"
      tone="danger"
      loading={loading}
    />
  )
}
