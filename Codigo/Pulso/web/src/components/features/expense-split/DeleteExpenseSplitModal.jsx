import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'

export function DeleteExpenseSplitModal({ open, onClose, onConfirm, divisao, loading }) {
  if (!divisao) return null

  return (
    <ConfirmModal
      isOpen={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Excluir divisão?"
      message={`"${divisao.titulo}" some de vez, com quem já pagou e quem não pagou.`}
      confirmLabel="Excluir"
      cancelLabel="Cancelar"
      tone="danger"
      loading={loading}
    />
  )
}
