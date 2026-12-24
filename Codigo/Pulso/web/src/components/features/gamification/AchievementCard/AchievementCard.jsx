import { AchievementBadge } from '../AchievementBadge/AchievementBadge.jsx'
import { subtituloDaConquista } from '@/utils/gamification/achievementsView.js'

/** Cartão de uma conquista: badge, nome e data (desbloqueada) ou progresso (bloqueada). */
export function AchievementCard({ conquista, onClick, decorativo = false, className = '' }) {
  const corpo = (
    <>
      <AchievementBadge
        nome={conquista.nome}
        raridade={conquista.raridade}
        categoria={conquista.categoria}
        icone={conquista.icone}
        desbloqueada={conquista.desbloqueada}
        progresso={conquista.progresso}
        size="md"
      />
      <span className="ach-conquista__nome">{conquista.nome}</span>
      <span className="ach-conquista__sub">{subtituloDaConquista(conquista)}</span>
    </>
  )
  const classes = `ach-conquista ${conquista.desbloqueada ? 'ach-conquista--aberta' : 'ach-conquista--fechada'} ${className}`

  if (decorativo) {
    return (
      <div className={classes} aria-hidden="true">
        {corpo}
      </div>
    )
  }

  return (
    <button type="button" className={classes} onClick={() => onClick?.(conquista.codigo)}>
      {corpo}
    </button>
  )
}
