import { Target } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from './InsightCard.jsx'

const textoMeses = (n) => `${n} ${n === 1 ? 'mês' : 'meses'}`

/** O que as economias sugeridas fariam pelas suas metas (tempo para concluir). */
export function GoalImpactCard({ impacto }) {
  if (!impacto?.metas?.length) return null
  return (
    <InsightCard
      title="Impacto nas suas metas"
      subtitle={`Se você economizar ${formatCurrency(impacto.economiaMensal)} por mês com as sugestões`}
      icon={<Target size={18} />}
      className="insights-area--impact"
    >
      <ul className="insights-impact">
        {impacto.metas.map((meta) => (
          <li key={meta.metaId} className="insights-impact__item">
            <div className="insights-impact__head">
              <strong>{meta.nome}</strong>
              <span className="insights-muted">Faltam {formatCurrency(meta.restante)}</span>
            </div>
            {meta.mesesNoRitmo != null ? (
              <p>
                No ritmo atual ({formatCurrency(meta.ritmoMensal)}/mês):{' '}
                <strong>{textoMeses(meta.mesesNoRitmo)}</strong>. Com a economia:{' '}
                <strong>{textoMeses(meta.mesesComEconomia)}</strong>
                {meta.mesesAntecipados > 0 ? `, ${textoMeses(meta.mesesAntecipados)} mais cedo.` : '.'}
              </p>
            ) : (
              <p>
                Sem aportes recentes. Com a economia, você concluiria em{' '}
                <strong>{textoMeses(meta.mesesComEconomia)}</strong>.
              </p>
            )}
          </li>
        ))}
      </ul>
    </InsightCard>
  )
}
