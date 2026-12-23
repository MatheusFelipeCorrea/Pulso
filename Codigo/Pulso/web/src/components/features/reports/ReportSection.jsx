import { useId } from 'react'
import { BarChart3 } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'

export const REPORT_EMPTY_MESSAGE = 'Sem movimentações neste período.'

/** Card de um bloco do relatório: título, ações e os estados de carregamento, erro e vazio. */
export function ReportSection({
  title,
  subtitle,
  actions,
  loading = false,
  error = null,
  onRetry,
  empty = false,
  emptyMessage = REPORT_EMPTY_MESSAGE,
  className,
  children,
}) {
  const titleId = useId()

  let body = children
  if (loading) {
    body = <SpinnerDots center label={`Carregando ${title.toLowerCase()}...`} />
  } else if (error) {
    body = (
      <ErrorState
        variant="inline"
        size="compact"
        title="Não foi possível carregar"
        message={error}
        onRetry={onRetry}
      />
    )
  } else if (empty) {
    body = (
      <div className="reports-empty">
        <span className="reports-empty__icon" aria-hidden>
          <BarChart3 size={20} />
        </span>
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <section className={cn('reports-card', className)} aria-labelledby={titleId} aria-busy={loading}>
      <header className="reports-card__header">
        <div className="reports-card__heading">
          <h2 id={titleId} className="reports-card__title">
            {title}
          </h2>
          {subtitle ? <p className="reports-card__subtitle">{subtitle}</p> : null}
        </div>
        {actions ? <div className="reports-card__actions">{actions}</div> : null}
      </header>
      <div className="reports-card__body">{body}</div>
    </section>
  )
}
