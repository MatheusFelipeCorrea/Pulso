import { AlertTriangle, BellRing, CheckCircle2 } from 'lucide-react'
import { InsightCard } from '../InsightCard.jsx'

/** Alertas preditivos (orçamento, benefício acabando, meta atrasada, saldo negativo). */
export function PredictiveAlerts({ alertas = [] }) {
  return (
    <InsightCard
      title="Alertas"
      subtitle="O que merece atenção agora"
      icon={<BellRing size={18} />}
      tone={alertas.length ? 'amber' : 'success'}
      className="insights-area--alerts"
    >
      {alertas.length === 0 ? (
        <p className="insights-ok">
          <CheckCircle2 size={18} aria-hidden /> Nenhum alerta por enquanto. Tudo em linha.
        </p>
      ) : (
        <ul className="insights-alerts">
          {alertas.map((alerta, i) => (
            <li key={`${alerta.tipo}-${i}`} className={`insights-alert insights-alert--${alerta.severidade}`}>
              <AlertTriangle size={16} aria-hidden />
              <span>{alerta.texto}</span>
            </li>
          ))}
        </ul>
      )}
    </InsightCard>
  )
}
