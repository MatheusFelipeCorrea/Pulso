import { Lightbulb } from 'lucide-react'
import { GamificationBlock, BlocoVazio } from './GamificationBlock.jsx'

/** Porquinho com moedas (SVG, balanço sutil em CSS). */
const Porquinho = () => (
  <svg className="ach-porquinho" viewBox="0 0 120 96" aria-hidden="true">
    <circle className="ach-porquinho__moeda ach-porquinho__moeda--a" cx="62" cy="10" r="8" />
    <circle className="ach-porquinho__moeda ach-porquinho__moeda--b" cx="82" cy="4" r="6" />
    <g className="ach-porquinho__corpo">
      <ellipse cx="60" cy="58" rx="40" ry="30" className="ach-porquinho__pele" />
      <path d="M30 34 L38 18 L50 32 Z" className="ach-porquinho__orelha" />
      <ellipse cx="98" cy="60" rx="12" ry="10" className="ach-porquinho__focinho" />
      <circle cx="96" cy="58" r="1.8" className="ach-porquinho__narina" />
      <circle cx="102" cy="58" r="1.8" className="ach-porquinho__narina" />
      <circle cx="84" cy="48" r="3" className="ach-porquinho__olho" />
      <rect x="46" y="28" width="22" height="5" rx="2.5" className="ach-porquinho__fenda" />
      <rect x="40" y="80" width="10" height="14" rx="4" className="ach-porquinho__pata" />
      <rect x="72" y="80" width="10" height="14" rx="4" className="ach-porquinho__pata" />
      <path d="M20 54 C10 52 8 62 16 64" className="ach-porquinho__rabo" fill="none" />
    </g>
  </svg>
)

/** Dica do dia escolhida pelo perfil do usuário. `dica` = `{ codigo, tema, temaLabel, texto }`. */
export function DailyTip({ dica, loading, error, onRetry, className }) {
  return (
    <GamificationBlock
      title="Dica do dia"
      icon={<Lightbulb size={18} />}
      tone="amber"
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={className}
      empty={dica ? null : <BlocoVazio icone={<Lightbulb size={20} />}>Volte amanhã para uma nova dica.</BlocoVazio>}
    >
      {dica ? (
        <div className="ach-dica">
          <Porquinho />
          <div className="ach-dica__texto">
            <span className="ach-selo">{dica.temaLabel}</span>
            <p>{dica.texto}</p>
          </div>
        </div>
      ) : null}
    </GamificationBlock>
  )
}
