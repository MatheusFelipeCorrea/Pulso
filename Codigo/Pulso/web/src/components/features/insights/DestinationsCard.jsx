import { Store } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { RECURSO_RELATORIO } from '@/utils/reportUtils.js'
import { InsightCard } from './InsightCard.jsx'
import { textoPercentual } from '@/utils/insightUtils.js'

/** Destinos concretos do dinheiro: estabelecimentos e recursos usados no mês. */
export function DestinationsCard({ estabelecimentos = [], destinos = [] }) {
  const lugares = estabelecimentos.filter((e) => e.total > 0).slice(0, 4)
  const recursos = destinos.filter((d) => d.valor > 0)
  if (!lugares.length && !recursos.length) return null
  const maior = Math.max(...lugares.map((e) => e.total), 1)

  return (
    <InsightCard
      title="Destinos do dinheiro"
      subtitle="Os lugares e as carteiras que mais puxaram gasto neste mês"
      icon={<Store size={18} />}
      tone="primary"
      className="insights-area--destinations"
    >
      {lugares.length ? (
        <ul className="insights-destinos">
          {lugares.map((item) => (
            <li key={item.nome}>
              <div className="insights-destinos__head">
                <div>
                  <strong>{item.nome}</strong>
                  <span>
                    {item.vezes} {item.vezes === 1 ? 'vez' : 'vezes'}
                    {item.categoria ? ` · ${item.categoria}` : ''}
                    {item.percentualDaRenda != null ? ` · ${textoPercentual(item.percentualDaRenda)} da renda` : ''}
                  </span>
                </div>
                <strong>{formatCurrency(item.total)}</strong>
              </div>
              <div className="insights-destinos__track" aria-hidden>
                <span style={{ width: `${Math.max(6, (item.total / maior) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="insights-muted">Ainda não há estabelecimentos suficientes para montar o ranking.</p>
      )}

      {recursos.length ? (
        <>
          <h3 className="insights-subtitle insights-subtitle--spaced">De qual carteira saiu</h3>
          <ul className="insights-recursos">
            {recursos.map((item) => {
              const config = RECURSO_RELATORIO[item.recurso] ?? { label: item.recurso, colorVar: '--ds-color-primary' }
              return (
                <li key={item.recurso} style={{ '--insights-recurso': `var(${config.colorVar})` }}>
                  <span>{config.label}</span>
                  <strong>{formatCurrency(item.valor)}</strong>
                  <em>{textoPercentual(item.percentual)}</em>
                </li>
              )
            })}
          </ul>
        </>
      ) : null}
    </InsightCard>
  )
}
