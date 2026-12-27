import { Check, HeartPulse, X } from 'lucide-react'
import { InsightCard } from '../InsightCard.jsx'
import { ScoreHistoryChart } from '../ScoreHistoryChart.jsx'

const faixaDoScore = (score) => {
  if (score < 40) return { rotulo: 'Atenção', cor: 'var(--ds-color-danger)' }
  if (score < 70) return { rotulo: 'Regular', cor: 'var(--ds-color-warning)' }
  return { rotulo: 'Saudável', cor: 'var(--ds-color-success)' }
}

/** Score de saúde financeira (0–100), o que pesa nele e a evolução dos últimos 30 dias. */
export function HealthScoreCard({ score, pontos = [] }) {
  if (!score) return null
  const valor = Math.max(0, Math.min(100, Number(score.score) || 0))
  const faixa = faixaDoScore(valor)
  const positivos = score.checklist.filter((item) => item.ok).length

  return (
    <InsightCard
      title="Saúde financeira"
      subtitle={`${positivos} de ${score.checklist.length} indicadores positivos`}
      icon={<HeartPulse size={18} />}
      tone={valor >= 70 ? 'success' : valor >= 40 ? 'amber' : 'danger'}
      className="insights-area--score"
      actions={
        <span className="insights-score__badge" style={{ '--insights-gauge': faixa.cor }}>
          {score.label || faixa.rotulo}
        </span>
      }
    >
      <div className="insights-score">
        <div className="insights-score__board">
          <div className="insights-score__summary">
            <p className="insights-score__kicker">Nota do mês</p>
            <p className="insights-score__value" style={{ color: faixa.cor }}>
              {valor}
              <span>de 100</span>
            </p>
            <p className="insights-score__message">{score.comentario || score.mensagem}</p>
            <div className="insights-score__scale" aria-hidden>
              <span>0</span>
              <span className="insights-score__scale-track">
                <span className="insights-score__scale-fill" style={{ width: `${valor}%`, background: faixa.cor }} />
              </span>
              <span>100</span>
            </div>
          </div>
          <ul className="insights-checklist">
            {score.checklist.map((item) => (
              <li
                key={item.id}
                className={`insights-checklist__item insights-checklist__item--${item.ok ? 'ok' : 'no'}`}
              >
                {item.ok ? <Check size={14} aria-hidden /> : <X size={14} aria-hidden />}
                <span>{item.texto}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {pontos.length >= 2 ? (
        <div className="insights-score__history">
          <h3 className="insights-subtitle">Últimos 30 dias</h3>
          <ScoreHistoryChart pontos={pontos} />
        </div>
      ) : (
        <p className="insights-score__history-empty">
          A evolução aparece quando houver pelo menos dois registros da nota.
        </p>
      )}
    </InsightCard>
  )
}
