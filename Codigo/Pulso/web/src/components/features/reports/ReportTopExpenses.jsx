import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { TruncatedText } from '@/design-system/components/data-display/TruncatedText/TruncatedText.jsx'
import { RECURSO_RELATORIO, formatDiaMes } from '@/utils/reportUtils.js'
import { ReportCategoryBadge, ReportCategoryIcon } from './ReportCategoryChip.jsx'

/** Top 5 despesas do período em lista compacta, com barra proporcional ao maior gasto. */
export function ReportTopExpenses({ gastos = [] }) {
  const maior = Math.max(...gastos.map((g) => Number(g.valor)), 0)

  return (
    <ol className="reports-top" aria-label="Maiores gastos do período">
      {gastos.map((gasto, index) => {
        const titulo = gasto.descricao || gasto.categoria?.nome || 'Despesa'
        const valor = Number(gasto.valor)
        const recurso = RECURSO_RELATORIO[gasto.recurso]?.label
        return (
          <li key={gasto.id} className="reports-top__item">
            <span className="reports-top__rank" aria-hidden>
              {index + 1}
            </span>
            <ReportCategoryIcon categoria={gasto.categoria} />
            <div className="reports-top__main">
              <div className="reports-top__line">
                <TruncatedText className="reports-top__title" text={titulo} />
                <strong className="reports-top__value">{formatCurrency(valor)}</strong>
              </div>
              <div className="reports-top__meta">
                <ReportCategoryBadge categoria={gasto.categoria} />
                <span>{formatDiaMes(gasto.data)}</span>
                {recurso ? <span>· {recurso}</span> : null}
              </div>
              <span className="reports-top__bar" aria-hidden>
                <span style={{ width: `${maior > 0 ? (valor / maior) * 100 : 0}%` }} />
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function ReportTopExpensesLink({ to }) {
  return (
    <Link to={to} className="reports-link">
      Ver todos
      <ArrowRight size={14} aria-hidden />
    </Link>
  )
}
