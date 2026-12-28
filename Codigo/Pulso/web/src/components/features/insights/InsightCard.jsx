import { useId } from 'react'
import { cn } from '@/design-system/utils/cn.js'

/** Card de um bloco do painel de insights: ícone, título, subtítulo e ações no topo. */
export function InsightCard({ title, subtitle, icon, actions, tone, className, children }) {
  const titleId = useId()
  return (
    <section className={cn('insights-card', tone && `insights-card--${tone}`, className)} aria-labelledby={titleId}>
      <header className="insights-card__header">
        {icon ? (
          <span className="insights-card__icon" aria-hidden>{icon}</span>
        ) : null}
        <div className="insights-card__heading">
          <h2 id={titleId} className="insights-card__title">
            {title}
          </h2>
          {subtitle ? <p className="insights-card__subtitle">{subtitle}</p> : null}
        </div>
        {actions ? <div className="insights-card__actions">{actions}</div> : null}
      </header>
      <div className="insights-card__body">{children}</div>
    </section>
  )
}
