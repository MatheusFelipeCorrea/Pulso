import { faixaDoScore } from '@/utils/insightUtils.js'

/** Semicírculo do score (0–100), no mesmo desenho do Dashboard. */
export function InsightsScoreGauge({ score, label }) {
  const valor = Math.max(0, Math.min(100, Number(score) || 0))
  const raio = 68
  const meia = Math.PI * raio
  const preenchido = (valor / 100) * meia
  const faixa = faixaDoScore(valor)

  return (
    <div className="insights-gauge" style={{ '--insights-gauge': faixa.cor }}>
      <svg viewBox="0 0 200 118" role="img" aria-label={`Score ${valor} de 100, ${label || faixa.rotulo}`}>
        <path
          className="insights-gauge__track"
          d="M 32 98 A 68 68 0 0 1 168 98"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          className="insights-gauge__fill"
          d="M 32 98 A 68 68 0 0 1 168 98"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${preenchido} ${meia}`}
        />
      </svg>
      <div className="insights-gauge__score">
        <strong>{valor}</strong>
        <span>{label || faixa.rotulo}</span>
      </div>
    </div>
  )
}
