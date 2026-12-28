import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { MonthPicker } from '@/design-system/components/pickers/MonthPicker/MonthPicker.jsx'
import { monthPickerParaPeriodo, periodoAtual, periodoParaMonthPicker } from '@/utils/transactionRecurrence.js'
import { mesMinimo, somarMes } from '@/utils/insightUtils.js'

/** Seletor de mês dos insights: setas + MonthPicker, de 12 meses atrás até o mês atual. */
export function InsightsMonthNav({ mes, onChange, disabled = false }) {
  const atual = periodoAtual()
  const minimo = mesMinimo(atual)
  const anoMinimo = Number(minimo.slice(0, 4))

  const escolher = (valor) => {
    const novo = monthPickerParaPeriodo(valor)
    if (novo >= minimo && novo <= atual) onChange(novo)
  }

  return (
    <nav className="insights-month-nav" aria-label="Mês dos insights">
      <Tooltip content="Mês anterior" position="bottom">
        <button
          type="button"
          className="insights-month-nav__arrow insights-month-nav__arrow--prev"
          onClick={() => onChange(somarMes(mes, -1))}
          disabled={disabled || mes <= minimo}
          aria-label="Mês anterior"
        ><ChevronLeft size={18} aria-hidden /></button>
      </Tooltip>
      <MonthPicker
        className="insights-month-nav__picker"
        value={periodoParaMonthPicker(mes)}
        onChange={escolher}
        minYear={anoMinimo}
        disableFuture
        monthDisplay="compact"
        disabled={disabled}
      />
      <Tooltip content="Próximo mês" position="bottom">
        <button
          type="button"
          className="insights-month-nav__arrow insights-month-nav__arrow--next"
          onClick={() => onChange(somarMes(mes, 1))}
          disabled={disabled || mes >= atual}
          aria-label="Próximo mês"
        ><ChevronRight size={18} aria-hidden /></button>
      </Tooltip>
    </nav>
  )
}
