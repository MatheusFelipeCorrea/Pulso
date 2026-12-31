import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { calcSaldoDivida } from '@/utils/debtBalanceUtils.js'
import { formatPersonName } from '@/utils/personName.js'

export function SettleDebtModal({ open, onClose, onConfirm, divida, loading }) {
  if (!divida) return null
  const nome = formatPersonName(divida.nomePessoa)
  const valor = formatCurrency(calcSaldoDivida(divida).valorRestante)
  return (
    <ConfirmModal
      isOpen={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Quitar tudo?"
      message={
        divida.direcao === 'ME_DEVEM'
          ? `Anoto que ${nome} te pagou os ${valor} que faltavam.`
          : `Anoto que você pagou os ${valor} que faltavam pra ${nome}.`
      }
      confirmLabel="Quitar"
      cancelLabel="Cancelar"
      tone="warning"
      loading={loading}
    />
  )
}
