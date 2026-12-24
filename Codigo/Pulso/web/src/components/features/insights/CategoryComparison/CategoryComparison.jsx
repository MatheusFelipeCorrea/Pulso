import { Scale } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from '../InsightCard.jsx'

const tomDaVariacao = (variacao) => {
  if (variacao == null) return 'neutral'
  if (variacao >= 15) return 'up'
  if (variacao <= -15) return 'down'
  return 'neutral'
}

/** "Você vs você mesmo": cada categoria contra a média dos 3 meses anteriores. */
export function CategoryComparison({ categorias = [] }) {
  const lista = categorias.filter((c) => c.atual > 0)
  return (
    <InsightCard
      title="Você vs você mesmo"
      subtitle="Cada categoria contra a sua média dos 3 meses anteriores"
      icon={<Scale size={18} />}
      className="insights-area--categories"
    >
      {lista.length === 0 ? (
        <p className="insights-muted">Sem gastos por categoria neste mês.</p>
      ) : (
        <ul className="insights-categories">
          {lista.map((c) => {
            const maximo = Math.max(c.atual, c.mediaAnteriores, 1)
            const tom = tomDaVariacao(c.variacaoMedia)
            return (
              <li key={c.categoriaId ?? c.nome} className="insights-category">
                <div className="insights-category__head">
                  <strong>{c.nome}</strong>
                  <span className={`insights-category__badge insights-category__badge--${tom}`}>
                    {c.variacaoMedia == null
                      ? 'Novo'
                      : `${c.variacaoMedia > 0 ? '+' : ''}${Math.round(c.variacaoMedia)}%`}
                  </span>
                </div>
                <div className="insights-category__bars" aria-hidden>
                  <span
                    className="insights-category__bar insights-category__bar--now"
                    style={{ width: `${(c.atual / maximo) * 100}%` }}
                  />
                  <span
                    className="insights-category__bar insights-category__bar--avg"
                    style={{ width: `${(c.mediaAnteriores / maximo) * 100}%` }}
                  />
                </div>
                <div className="insights-category__values">
                  <span>
                    Neste mês <strong>{formatCurrency(c.atual)}</strong>
                  </span>
                  <span>
                    Sua média <strong>{formatCurrency(c.mediaAnteriores)}</strong>
                  </span>
                </div>
                {c.comentario ? <p className="insights-category__comment">{c.comentario}</p> : null}
              </li>
            )
          })}
        </ul>
      )}
    </InsightCard>
  )
}
