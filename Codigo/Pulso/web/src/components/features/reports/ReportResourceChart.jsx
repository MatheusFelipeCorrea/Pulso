import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { RECURSO_RELATORIO, formatPercentual } from '@/utils/reportUtils.js'

/** Barras horizontais com o gasto do período em cada recurso; recursos sem gasto ficam esmaecidos. */
export function ReportResourceChart({ recursos = [] }) {
  const total = recursos.reduce((acc, r) => acc + Number(r.valor), 0)
  const ordenados = [...recursos].sort((a, b) => Number(b.valor) - Number(a.valor))

  return (
    <div className="reports-resources">
      <div className="reports-chart__totals">
        <span className="reports-chart__total reports-chart__total--expense">
          <span>Total gasto</span>
          <strong>{formatCurrency(total)}</strong>
        </span>
      </div>
      <ul className="reports-resources__list" aria-label="Gastos por recurso">
        {ordenados.map((item) => {
          const config = RECURSO_RELATORIO[item.recurso] ?? { label: item.recurso, colorVar: '--ds-color-primary' }
          const valor = Number(item.valor)
          const vazio = valor === 0
          return (
            <li
              key={item.recurso}
              className="reports-resources__item"
              data-vazio={vazio || undefined}
              style={{ '--reports-resource-color': `var(${config.colorVar})` }}
            >
              <div className="reports-resources__top">
                <span className="reports-resources__label">
                  <span className="reports-resources__dot" aria-hidden />
                  {config.label}
                </span>
                <span className="reports-resources__values">
                  {vazio ? (
                    <span className="reports-resources__none">Sem gastos</span>
                  ) : (
                    <>
                      <strong>{formatCurrency(valor)}</strong>
                      <span className="reports-resources__pct">{formatPercentual(item.percentual)}</span>
                    </>
                  )}
                </span>
              </div>
              <div
                className="reports-resources__track"
                role="progressbar"
                aria-label={`${config.label}: ${formatPercentual(item.percentual)} das despesas`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(Number(item.percentual))}
              >
                <span
                  className="reports-resources__bar"
                  style={{ width: `${vazio ? 0 : Math.max(Number(item.percentual), 1.5)}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
