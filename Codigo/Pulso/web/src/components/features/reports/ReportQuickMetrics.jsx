import { CalendarDays, Flame, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatDiaMes, formatPercentual } from '@/utils/reportUtils.js'

function Metric({ icon: Icon, modifier, label, value, hint }) {
  return (
    <article className={`reports-metric reports-metric--${modifier}`}>
      <span className="reports-metric__icon" aria-hidden>
        <Icon size={18} />
      </span>
      <div className="reports-metric__content">
        <span className="reports-metric__label">{label}</span>
        <strong className="reports-metric__value">{value}</strong>
        {hint ? <span className="reports-metric__hint">{hint}</span> : null}
      </div>
    </article>
  )
}

function textoCrescimento(categoria) {
  if (categoria.variacaoPercentual == null) return `Nova no período (+${formatCurrency(Number(categoria.variacaoValor))})`
  return `${formatPercentual(categoria.variacaoPercentual, { sinal: true })} (+${formatCurrency(Number(categoria.variacaoValor))})`
}

/** Média diária, dia mais caro e categoria que mais cresceu. */
export function ReportQuickMetrics({ metricas }) {
  if (!metricas) return null
  const { mediaDiaria, diaMaisCaro, categoriaQueMaisCresceu } = metricas

  return (
    <div className="reports-metrics">
      <Metric
        icon={CalendarDays}
        modifier="daily"
        label="Média diária de gastos"
        value={`${formatCurrency(Number(mediaDiaria))}/dia`}
      />
      <Metric
        icon={Flame}
        modifier="peak"
        label="Dia mais caro"
        value={diaMaisCaro ? formatDiaMes(diaMaisCaro.data) : 'Sem gastos'}
        hint={diaMaisCaro ? `${formatCurrency(Number(diaMaisCaro.total))} gastos no dia` : null}
      />
      <Metric
        icon={TrendingUp}
        modifier="growth"
        label="Categoria que mais cresceu"
        value={categoriaQueMaisCresceu?.categoria?.nome ?? 'Nenhuma cresceu'}
        hint={categoriaQueMaisCresceu ? textoCrescimento(categoriaQueMaisCresceu) : 'Gastos estáveis ou em queda'}
      />
    </div>
  )
}
