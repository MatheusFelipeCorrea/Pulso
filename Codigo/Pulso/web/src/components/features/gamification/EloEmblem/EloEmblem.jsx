import { useId } from 'react'
import { corDoElo, eloDe } from '../../../../utils/gamification/achievementTheme'

const TAMANHOS = { sm: 40, md: 64, lg: 96, xl: 140 }

const ESCUDO = 'M60 26 L88 36 V62 C88 82 76 96 60 106 C44 96 32 82 32 62 V36 Z'
const ESCUDO_INTERNO = 'M60 33 L82 41 V62 C82 78 73 89 60 98 C47 89 38 78 38 62 V41 Z'
const ASA =
  'M33 44 C22 40 11 44 4 54 C13 52 19 53 25 56 C15 58 9 64 7 72 C15 67 21 66 28 68 C21 72 17 78 17 85 C23 79 28 76 33 75 Z'
const COROA = 'M40 30 L43 12 L52 22 L60 6 L68 22 L77 12 L80 30 Z'

/**
 * Emblema do elo: escudo (Bronze, Prata), escudo com asas (Ouro, Platina) e escudo com asas e coroa
 * (Diamante, Lendário). A divisão (III, II, I) vai no centro do escudo.
 */
export function EloEmblem({ tier = 'BRONZE', divisao, size = 'md', className = '' }) {
  const id = useId().replace(/:/g, '')
  const px = TAMANHOS[size] ?? TAMANHOS.md
  const { nome, forma } = eloDe(tier)
  const { de, para } = corDoElo(tier)
  const comAsas = forma === 'asas' || forma === 'coroa'
  const rotulo = divisao ? `Elo ${nome} ${divisao}` : `Elo ${nome}`

  return (
    <div
      className={['pulso-elo', `pulso-elo--${String(tier).toLowerCase()}`, className].filter(Boolean).join(' ')}
      role="img"
      aria-label={rotulo}
      style={{ width: px, height: px }}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: para }} />
            <stop offset="100%" style={{ stopColor: de }} />
          </linearGradient>
          <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: `color-mix(in srgb, ${de} 70%, #fff)` }} />
            <stop offset="100%" style={{ stopColor: `color-mix(in srgb, ${de} 75%, #000)` }} />
          </linearGradient>
        </defs>

        {comAsas && (
          <g fill={`url(#${id}-metal)`} stroke={de} strokeWidth="1.5" strokeLinejoin="round" data-testid="elo-asas">
            <path d={ASA} />
            <path d={ASA} transform="translate(120 0) scale(-1 1)" />
          </g>
        )}

        {forma === 'coroa' && (
          <path
            d={COROA}
            fill={`url(#${id}-metal)`}
            stroke={de}
            strokeWidth="1.5"
            strokeLinejoin="round"
            data-testid="elo-coroa"
          />
        )}

        <path d={ESCUDO} fill={`url(#${id}-metal)`} stroke={de} strokeWidth="2" strokeLinejoin="round" />
        <path d={ESCUDO_INTERNO} fill={`url(#${id}-face)`} />
        <path d="M38 41 L60 33 L82 41 V50 C70 45 50 45 38 50 Z" fill="rgba(255,255,255,0.18)" />

        {tier === 'LENDARIO' && (
          <g fill="#fff" opacity="0.85">
            <circle cx="47" cy="24" r="1.8" />
            <circle cx="60" cy="16" r="2.2" />
            <circle cx="73" cy="24" r="1.8" />
          </g>
        )}

        {divisao && (
          <text
            x="60"
            y="74"
            textAnchor="middle"
            className="pulso-elo__divisao"
            fontSize={divisao.length > 2 ? 22 : 26}
          >
            {divisao}
          </text>
        )}
      </svg>
    </div>
  )
}

export default EloEmblem
