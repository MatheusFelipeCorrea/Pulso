import { createElement, useId } from 'react'
import { Lock } from 'lucide-react'
import { categoriaDe, raridadeDe, rotuloDaConquista } from '../../../../utils/gamification/achievementTheme'
import { iconeDaConquista } from '../../../../utils/gamification/achievementIcons'

const TAMANHOS = { sm: 48, md: 72, lg: 112 }

const hexagono = (raio) =>
  Array.from({ length: 6 }, (_, i) => {
    const angulo = (Math.PI / 3) * i - Math.PI / 2
    return `${(50 + raio * Math.cos(angulo)).toFixed(2)},${(50 + raio * Math.sin(angulo)).toFixed(2)}`
  }).join(' ')

const MOLDURA = hexagono(47)
const MIOLO = hexagono(38)

const percentual = (progresso) => {
  if (!progresso?.alvo) return 0
  return Math.max(0, Math.min(100, (Number(progresso.atual) / Number(progresso.alvo)) * 100))
}

/**
 * Medalha hexagonal: moldura na cor da raridade, miolo na cor da categoria e o ícone do catálogo.
 * Bloqueada fica cinza com cadeado e mostra o progresso como um traço em volta da moldura.
 */
export function AchievementBadge({
  nome,
  raridade = 'COMUM',
  categoria,
  icone,
  desbloqueada = false,
  nova = false,
  progresso = null,
  size = 'md',
  className = '',
}) {
  const id = useId().replace(/:/g, '')
  const px = TAMANHOS[size] ?? TAMANHOS.md
  const corRaridade = desbloqueada ? raridadeDe(raridade).cor : 'var(--ds-badge-locked-frame)'
  const corCategoria = desbloqueada ? categoriaDe(categoria).cor : 'var(--ds-badge-locked-core)'
  const pct = desbloqueada ? 0 : percentual(progresso)

  const classes = [
    'pulso-badge',
    `pulso-badge--${String(raridade).toLowerCase()}`,
    desbloqueada ? 'pulso-badge--desbloqueada' : 'pulso-badge--bloqueada',
    desbloqueada && nova && 'pulso-badge--nova',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classes}
      role="img"
      aria-label={rotuloDaConquista({ nome, raridade, desbloqueada, nova, progresso })}
      style={{ width: px, height: px, '--pulso-badge-raridade': corRaridade, '--pulso-badge-categoria': corCategoria }}
    >
      <svg viewBox="0 0 100 100" className="pulso-badge__svg" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-moldura`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--pulso-badge-raridade)' }} />
            <stop offset="100%" style={{ stopColor: 'color-mix(in srgb, var(--pulso-badge-raridade) 55%, #000)' }} />
          </linearGradient>
          <radialGradient id={`${id}-miolo`} cx="35%" cy="30%" r="80%">
            <stop offset="0%" style={{ stopColor: 'color-mix(in srgb, var(--pulso-badge-categoria) 65%, #fff)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--pulso-badge-categoria)' }} />
          </radialGradient>
          <clipPath id={`${id}-clip`}>
            <polygon points={MOLDURA} />
          </clipPath>
        </defs>

        <polygon points={MOLDURA} fill={`url(#${id}-moldura)`} className="pulso-badge__moldura" />
        <polygon points={MIOLO} fill={`url(#${id}-miolo)`} className="pulso-badge__miolo" />
        <polygon points={MIOLO} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />

        {!desbloqueada && pct > 0 && (
          <polygon
            points={hexagono(43)}
            fill="none"
            pathLength="100"
            strokeDasharray={`${pct} 100`}
            strokeLinecap="round"
            className="pulso-badge__progresso"
            data-testid="badge-progresso"
          />
        )}

        <g clipPath={`url(#${id}-clip)`} className="pulso-badge__brilho">
          <rect x="-60" y="-10" width="30" height="120" fill="rgba(255,255,255,0.45)" transform="rotate(20)" />
        </g>
      </svg>

      <span className="pulso-badge__icone" aria-hidden="true">
        {createElement(iconeDaConquista(icone), { size: Math.round(px * 0.36), strokeWidth: 2.2 })}
      </span>

      {!desbloqueada && (
        <span className="pulso-badge__cadeado" aria-hidden="true">
          <Lock size={Math.max(10, Math.round(px * 0.16))} strokeWidth={2.6} />
        </span>
      )}
    </div>
  )
}

export default AchievementBadge
