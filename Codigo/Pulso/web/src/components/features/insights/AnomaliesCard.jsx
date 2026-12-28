import { Repeat, SearchCheck } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from './InsightCard.jsx'

/** Gastos fora do padrão (sempre como "possível") e assinaturas recorrentes detectadas. */
export function AnomaliesCard({ anomalias = [], assinaturas }) {
  const todos = assinaturas?.itens ?? []
  const itens = todos.slice(0, 4)
  const anomaliasVisiveis = anomalias.slice(0, 3)
  return (
    <InsightCard
      title="Fora do padrão e assinaturas"
      subtitle="Sinais que valem uma conferida"
      icon={<SearchCheck size={18} />}
      tone={anomalias.length ? 'amber' : undefined}
      className="insights-area--anomalies"
    >
      <h3 className="insights-subtitle">Possíveis anomalias</h3>
      {anomalias.length === 0 ? (
        <p className="insights-muted">Nada fora do padrão neste mês.</p>
      ) : (
        <ul className="insights-list">
          {anomaliasVisiveis.map((a, i) => (
            <li key={`${a.tipo}-${i}`} className="insights-list__item">
              {a.texto}
            </li>
          ))}
        </ul>
      )}
      {anomalias.length > anomaliasVisiveis.length ? (
        <p className="insights-note">
          Mais {anomalias.length - anomaliasVisiveis.length} sinal(is) fora do padrão neste mês.
        </p>
      ) : null}

      <h3 className="insights-subtitle insights-subtitle--spaced">
        <Repeat size={14} aria-hidden /> Assinaturas e cobranças recorrentes
      </h3>
      {itens.length === 0 ? (
        <p className="insights-muted">Nenhuma cobrança recorrente identificada.</p>
      ) : (
        <>
          <ul className="insights-subs">
            {itens.map((item) => (
              <li key={item.chave} className="insights-subs__item">
                <div>
                  <strong>{item.nome}</strong>
                  <span className="insights-muted">Dia {item.diaCobranca}</span>
                </div>
                <strong>{formatCurrency(item.valorMedio)}</strong>
              </li>
            ))}
          </ul>
          <p className="insights-note">
            Total mensal em recorrências: {formatCurrency(assinaturas.totalMensal)}.
            {todos.length > itens.length ? ` E mais ${todos.length - itens.length}.` : ''}
          </p>
        </>
      )}
    </InsightCard>
  )
}
