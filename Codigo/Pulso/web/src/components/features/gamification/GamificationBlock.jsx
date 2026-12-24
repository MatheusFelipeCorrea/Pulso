import { useId } from 'react'
import { cn } from '@/design-system/utils/cn.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'

/**
 * Card de um bloco da tela de Gamificação: título (heading do bloco), ícone, ações e os 3 estados —
 * carregando (esqueleto), erro com "Tentar novamente" e vazio. `empty` recebe o nó do estado vazio.
 * `tone` (`primary`, `amber`, `success`) tinge borda, fundo e ícone.
 */
export function GamificationBlock({
  title,
  subtitle,
  icon = null,
  tone = null,
  actions,
  loading = false,
  error = null,
  onRetry,
  empty = null,
  hideTitle = false,
  className,
  bodyClassName,
  children,
}) {
  const titleId = useId()

  let body = children
  if (loading) {
    body = (
      <div className="ach-skeleton" role="status" aria-label={`Carregando ${title.toLowerCase()}`}>
        <Skeleton variant="title" width="45%" />
        <Skeleton variant="text" />
        <Skeleton variant="text" width="70%" />
      </div>
    )
  } else if (error) {
    body = (
      <ErrorState variant="inline" size="compact" title="Não foi possível carregar" message={error} onRetry={onRetry} />
    )
  } else if (empty) {
    body = empty
  }

  return (
    <section
      className={cn('ach-card', tone && `ach-card--${tone}`, className)}
      aria-labelledby={titleId}
      aria-busy={loading}
    >
      <header className={cn('ach-card__header', hideTitle && 'sr-only')}>
        {icon ? (
          <span className="ach-card__icone" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div className="ach-card__heading">
          <h2 id={titleId} className="ach-card__title">
            {title}
          </h2>
          {subtitle ? <p className="ach-card__subtitle">{subtitle}</p> : null}
        </div>
        {actions ? <div className="ach-card__actions">{actions}</div> : null}
      </header>
      <div className={cn('ach-card__body', bodyClassName)}>{body}</div>
    </section>
  )
}

/** Estado vazio de um bloco: ícone, frase e uma ação opcional. */
export function BlocoVazio({ icone, children, acao }) {
  return (
    <div className="ach-empty">
      {icone ? (
        <span className="ach-empty__icon" aria-hidden="true">
          {icone}
        </span>
      ) : null}
      <p>{children}</p>
      {acao}
    </div>
  )
}
