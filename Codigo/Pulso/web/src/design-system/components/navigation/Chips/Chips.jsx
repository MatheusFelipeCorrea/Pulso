import { cn } from '../../../utils/cn.js'

/**
 * Escolhas em chip. Uma por vez por padrão; com `multiple`, `value` é uma lista.
 * @param {Array<{value, label, icon?, disabled?}>} props.options
 */
export const Chips = ({ options = [], value, onChange, multiple = false, inline = false, className, 'aria-label': ariaLabel }) => {
  const ativo = (v) => (multiple ? (value ?? []).includes(v) : value === v)
  const escolher = (v) => {
    if (!multiple) return onChange?.(v)
    const atual = value ?? []
    return onChange?.(atual.includes(v) ? atual.filter((x) => x !== v) : [...atual, v])
  }
  return (
    <div role="group" aria-label={ariaLabel} className={cn('ds-chips', inline && 'ds-chips--linha', className)}>
      {options.map((opcao) => (
        <button
          key={opcao.value}
          type="button"
          aria-pressed={ativo(opcao.value)}
          disabled={opcao.disabled}
          className={cn('ds-chip', ativo(opcao.value) && 'ds-chip--ativo')}
          onClick={() => escolher(opcao.value)}
        >
          {opcao.icon ? <span aria-hidden="true">{opcao.icon}</span> : null}
          {opcao.label}
        </button>
      ))}
    </div>
  )
}
