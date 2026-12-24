import { Check, HeartPulse, X } from 'lucide-react'
import { ProgressCircle } from '@/design-system/components/data-display/ProgressCircle/ProgressCircle.jsx'
import { InsightCard } from '../InsightCard.jsx'
import { ScoreHistoryChart } from '../ScoreHistoryChart.jsx'
import { varianteDoScore } from '@/utils/insightUtils.js'

/** Score de saúde financeira (0–100), o que pesa nele e a evolução dos últimos 30 dias. */
export function HealthScoreCard({ score, pontos = [] }) {
  if (!score) return null
  return (
    <InsightCard
      title="Saúde financeira"
      subtitle="Mesmo cálculo do Dashboard"
      icon={<HeartPulse size={18} />}
      className="insights-area--score"
    >
      <div className="insights-score">
        <ProgressCircle value={score.score} size="xl" variant={varianteDoScore(score.score)}>
          <span className="insights-score__value">{score.score}</span>
          <span className="insights-score__label">{score.label}</span>
        </ProgressCircle>
        <div className="insights-score__details">
          <p className="insights-score__message">{score.comentario || score.mensagem}</p>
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
      <div className="insights-score__history">
        <h3 className="insights-subtitle">Últimos 30 dias</h3>
        <ScoreHistoryChart pontos={pontos} />
      </div>
    </InsightCard>
  )
}
