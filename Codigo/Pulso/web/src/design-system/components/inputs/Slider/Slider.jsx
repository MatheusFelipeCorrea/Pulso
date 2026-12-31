import { useId } from 'react'
import { cn } from '../../../utils/cn.js'

/**
 * Controle de arrastar com o valor sempre à vista. Anda pelo teclado como todo range do navegador.
 * @param {function} [props.formatValue] - texto do valor, também lido pelo leitor de tela
 */
export const Slider = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = String,
  cor = 'var(--ds-color-button-primary)',
  disabled = false,
  hideHeader = false,
  className,
  id: idProp,
}) => {
  const gerado = useId()
  const id = idProp ?? gerado
  const faixa = max - min
  const parte = faixa > 0 ? Math.min(100, Math.max(0, ((value - min) / faixa) * 100)) : 0
  const texto = formatValue(value)
  return (
    <div className={cn('ds-slider', className)}>
      <div className={cn('ds-slider__topo', hideHeader && 'sr-only')}>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{texto}</output>
      </div>
      <input
        id={id}
        type="range"
        className="ds-slider__campo"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={texto}
        onChange={(e) => onChange?.(Number(e.target.value))}
        style={{ '--cor': cor, '--parte': `${parte}%` }}
      />
    </div>
  )
}
