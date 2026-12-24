import { useId } from 'react'
import { cn } from '@/design-system/utils/cn.js'

/** Card de um bloco do painel de insights: ícone, título, subtítulo e ações no topo. */
export function InsightCard({ title, subtitle, icon, actions, className, children }) {
  const titleId = useId()
  return (
    <section className={cn('insights-card', className)} aria-labelledby={titleId}>
      <header className="insights-card__header">
        <div className="insights-card__heading">
          {icon ? (
            <span className="insights-card__icon" aria-hidden>
              {icon}
            </span>
          ) : null}
          <div>
            <h2 id={titleId} className="insights-card__title">
              {title}
            </h2>
            {subtitle ? <p className="insights-card__subtitle">{subtitle}</p> : null}
          </div>
        </div>
        {actions ? <div className="insights-card__actions">{actions}</div> : null}
      </header>
      <div className="insights-card__body">{children}</div>
    </section>
  )
}
