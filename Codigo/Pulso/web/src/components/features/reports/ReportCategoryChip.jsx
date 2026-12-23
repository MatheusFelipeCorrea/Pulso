import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'

const COR_PADRAO = '#7C3AED'

/** Ícone redondo na cor da categoria. */
export function ReportCategoryIcon({ categoria, size = 16 }) {
  const cor = categoria?.cor ?? COR_PADRAO
  return (
    <span
      className="reports-category-icon"
      style={{ color: cor, background: `color-mix(in srgb, ${cor} 16%, transparent)` }}
      aria-hidden
    >
      {resolveBadgeIcon(categoria?.icone ?? 'Tag', { size })}
    </span>
  )
}

/** Badge com o nome da categoria na cor dela. */
export function ReportCategoryBadge({ categoria }) {
  const cor = categoria?.cor ?? '#71717A'
  return (
    <span
      className="reports-category-badge"
      style={{ color: cor, background: `color-mix(in srgb, ${cor} 14%, transparent)` }}
    >
      {categoria?.nome ?? 'Sem categoria'}
    </span>
  )
}
