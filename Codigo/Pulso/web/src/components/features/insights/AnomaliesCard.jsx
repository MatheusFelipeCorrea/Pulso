import { Repeat, SearchCheck } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from './InsightCard.jsx'
import { diaMes } from '@/utils/insightUtils.js'

/** Gastos fora do padrão (sempre como "possível") e assinaturas recorrentes detectadas. */
export function AnomaliesCard({ anomalias = [], assinaturas }) {
  const itens = assinaturas?.itens ?? []
  return (
    <InsightCard
      title="Fora do padrão e assinaturas"
      subtitle="Sinais que valem uma conferida"
      icon={<SearchCheck size={18} />}
      className="insights-area--anomalies"
    >
      <h3 className="insights-subtitle">Possíveis anomalias</h3>
      {anomalias.length === 0 ? (
        <p className="insights-muted">Nada fora do padrão neste mês.</p>
      ) : (
        <ul className="insights-list">
          {anomalias.map((a, i) => (
            <li key={`${a.tipo}-${i}`} className="insights-list__item">
              {a.texto}
            </li>
          ))}
        </ul>
      )}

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
                  <span className="insights-muted">
                    Todo dia {item.diaCobranca} · próxima em {diaMes(item.proximaPrevista)}
                  </span>
                </div>
                <div className="insights-subs__values">
                  <strong>{formatCurrency(item.valorMedio)}</strong>
                  <span className="insights-muted">{formatCurrency(item.custoAnual)}/ano</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="insights-note">Total mensal em recorrências: {formatCurrency(assinaturas.totalMensal)}.</p>
        </>
      )}
    </InsightCard>
  )
}
