import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'

export function UnlinkGroupTripModal({ open, onClose, onConfirm, viagem, loading }) {
  if (!viagem) return null

  return (
    <ConfirmModal
      isOpen={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Desvincular viagem?"
      message={`A viagem para ${viagem.destino} será desvinculada do grupo e todas as pretensões de gasto dos membros serão apagadas. Essa ação não pode ser desfeita.`}
      confirmLabel="Desvincular"
      cancelLabel="Cancelar"
      tone="danger"
      loading={loading}
    />
  )
}
