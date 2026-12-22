import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'

export function UndoExpenseSplitPaymentModal({ open, onClose, onConfirm, participante, divisao, loading }) {
  if (!participante || !divisao) return null

  const aviso =
    divisao.status === 'QUITADA' ? ' A divisão volta a ficar em aberto.' : ''

  return (
    <ConfirmModal
      isOpen={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Desfazer pagamento?"
      message={`${participante.nome} voltará a constar como pendente em "${divisao.titulo}".${aviso}`}
      confirmLabel="Desfazer pagamento"
      cancelLabel="Cancelar"
      tone="warning"
      loading={loading}
    />
  )
}
