import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addMonths, format, parseISO } from 'date-fns'
import { MonthPicker } from '@/design-system/components/pickers/MonthPicker/MonthPicker.jsx'
import { monthPickerParaPeriodo, periodoParaMonthPicker } from '@/utils/transactionRecurrence.js'
import { cn } from '@/design-system/utils/cn.js'

/** Mês com setas e lista. `periodo` no formato 2026-12. */
export function EscolherMes({ periodo, onChange, disabled, futuro = false, minimo, rotulo = 'Mês', className }) {
  const andar = (n) => onChange?.(format(addMonths(parseISO(`${periodo}-01T12:00:00`), n), 'yyyy-MM'))
  const ultimo = !futuro && periodo >= format(new Date(), 'yyyy-MM')
  return (
    <div className={cn('escolher-mes', className)} role="group" aria-label={rotulo}>
      <button
        type="button"
        onClick={() => andar(-1)}
        disabled={disabled || (minimo && periodo <= minimo)}
        aria-label="Mês anterior"
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <MonthPicker
        value={periodoParaMonthPicker(periodo)}
        onChange={(v) => {
          const novo = monthPickerParaPeriodo(v)
          if (!minimo || novo >= minimo) onChange?.(novo)
        }}
        minYear={minimo ? Number(minimo.slice(0, 4)) : undefined}
        monthDisplay="compact"
        disableFuture={!futuro}
        disabled={disabled}
      />
      <button type="button" onClick={() => andar(1)} disabled={disabled || ultimo} aria-label="Próximo mês">
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  )
}
