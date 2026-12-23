import * as LucideIcons from 'lucide-react'

/**
 * Resolve nome Lucide (string) → componente de ícone.
 */
// eslint-disable-next-line react-refresh/only-export-components -- exporta utilitário junto do componente; afeta só o fast refresh em dev
export function resolveSidebarIcon(name, fallback = LucideIcons.Circle) {
  if (!name) return fallback
  return LucideIcons[name] ?? fallback
}

export function SidebarIcon({ name, size = 20, className = '', strokeWidth = 1.75 }) {
  const Icon = resolveSidebarIcon(name)
  // eslint-disable-next-line react-hooks/static-components -- ícone vem de mapa estático, não é um componente novo a cada render
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden />
}
