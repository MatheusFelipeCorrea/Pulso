import { getGoalIcon } from '@/utils/goalIconRules.js'

// eslint-disable-next-line react-refresh/only-export-components -- exporta utilitário junto do componente; afeta só o fast refresh em dev
export { getGoalIcon } from '@/utils/goalIconRules.js'

export function GoalIcon({ nome, status, className = '' }) {
  const Icon = getGoalIcon(nome)
  const tone =
    status === 'CONCLUIDA' ? 'success' : status === 'PAUSADA' ? 'warning' : 'primary'

  return (
    <span className={`goal-icon goal-icon--${tone} ${className}`.trim()} aria-hidden>
      {/* eslint-disable-next-line react-hooks/static-components -- ícone vem de mapa estático, não é um componente novo a cada render */}
      <Icon size={20} />
    </span>
  )
}
