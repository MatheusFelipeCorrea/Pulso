import { AchievementBadge } from '../AchievementBadge/AchievementBadge.jsx'
import { raridadeDe } from '@/utils/gamification/achievementTheme.js'
import { subtituloDaConquista } from '@/utils/gamification/achievementsView.js'

/**
 * Cartão de uma conquista: badge, nome e data (desbloqueada) ou progresso (bloqueada).
 * `layout="faixa"` deixa o badge ao lado do texto (vitrine); o padrão empilha (grade do painel).
 * `decorativo` = cópia do loop da vitrine: continua clicável, mas fora do Tab.
 */
export function AchievementCard({ conquista, onClick, decorativo = false, layout = 'grade', className = '' }) {
  const classes = [
    'ach-conquista',
    `ach-conquista--${layout}`,
    conquista.desbloqueada ? 'ach-conquista--aberta' : 'ach-conquista--fechada',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      style={{ '--ach-raridade': raridadeDe(conquista.raridade).cor }}
      tabIndex={decorativo ? -1 : undefined}
      onClick={() => onClick?.(conquista.codigo)}
    >
      <AchievementBadge
        nome={conquista.nome}
        raridade={conquista.raridade}
        categoria={conquista.categoria}
        icone={conquista.icone}
        desbloqueada={conquista.desbloqueada}
        progresso={conquista.progresso}
        size={layout === 'faixa' ? 'sm' : 'md'}
      />
      <span className="ach-conquista__texto">
        <span className="ach-conquista__nome">{conquista.nome}</span>
        <span className="ach-conquista__sub">{subtituloDaConquista(conquista)}</span>
      </span>
    </button>
  )
}
