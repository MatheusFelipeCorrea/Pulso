import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { formatPersonName } from '@/utils/personName.js'

export function ReopenDebtModal({ open, onClose, onConfirm, divida, loading }) {
  if (!divida) return null

  const nomePessoa = formatPersonName(divida.nomePessoa)

  return (
    <ConfirmModal
      isOpen={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Reabrir dívida?"
      message={`A dívida com ${nomePessoa} volta a ficar em aberto.`}
      confirmLabel="Reabrir"
      cancelLabel="Cancelar"
      tone="warning"
      loading={loading}
    />
  )
}
