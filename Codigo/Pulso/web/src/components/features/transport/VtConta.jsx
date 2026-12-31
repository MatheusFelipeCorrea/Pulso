import { formatCurrency } from '@/design-system/utils/formatCurrency.js'

/** Conta ao vivo das janelas do vale: o total e como o saldo fica, inclusive no negativo. */
export function VtConta({ itens = [], total, sobra }) {
  return (
    <div className="vt-conta">
      <span>
        {itens.join(', ')}
        <strong>{formatCurrency(total)}</strong>
      </span>
      <span>
        Seu vale fica com
        <strong className={sobra < 0 ? 'vt-conta__negativo' : undefined}>{formatCurrency(sobra)}</strong>
      </span>
    </div>
  )
}
