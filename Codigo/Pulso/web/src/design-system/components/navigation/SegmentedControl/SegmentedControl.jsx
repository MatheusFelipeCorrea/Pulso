import { useRef } from 'react'
import { cn } from '../../../utils/cn.js'
import { Tooltip } from '../../data-display/Tooltip/Tooltip.jsx'

/**
 * SegmentedControl — escolha única entre poucas opções (período, modo, tema).
 * Para navegar entre painéis use `Tabs`; aqui é um filtro (`radiogroup`).
 *
 * options: [{ value, label, icon?, disabled?, tooltip?, ariaLabel? }]
 */
export const SegmentedControl = ({
  options = [],
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  className,
  'aria-label': ariaLabel,
}) => {
  const refs = useRef({})
  const habilitadas = options.filter((o) => !o.disabled)

  const mover = (atual, delta) => {
    const idx = habilitadas.findIndex((o) => o.value === atual)
    const proxima = habilitadas[(idx + delta + habilitadas.length) % habilitadas.length]
    if (!proxima) return
    onChange?.(proxima.value)
    refs.current[proxima.value]?.focus()
  }

  const handleKeyDown = (e, optionValue) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      mover(optionValue, 1)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      mover(optionValue, -1)
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn('ds-segmented', `ds-segmented--${size}`, fullWidth && 'ds-segmented--full', className)}
    >
      {options.map((option) => {
        const ativo = option.value === value
        const botao = (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[option.value] = node
            }}
            type="button"
            role="radio"
            aria-checked={ativo}
            aria-label={option.ariaLabel}
            tabIndex={ativo || (value == null && option === habilitadas[0]) ? 0 : -1}
            disabled={option.disabled}
            className={cn('ds-segmented__option', ativo && 'ds-segmented__option--active')}
            onClick={() => !option.disabled && onChange?.(option.value)}
            onKeyDown={(e) => handleKeyDown(e, option.value)}
          >
            {option.icon ? (
              <span className="ds-segmented__icon" aria-hidden="true">
                {option.icon}
              </span>
            ) : null}
            {option.label ? <span className="ds-segmented__label">{option.label}</span> : null}
          </button>
        )
        return option.tooltip ? (
          <Tooltip key={option.value} content={option.tooltip} wrapperClassName="ds-segmented__tooltip" bare>
            {botao}
          </Tooltip>
        ) : (
          botao
        )
      })}
    </div>
  )
}
