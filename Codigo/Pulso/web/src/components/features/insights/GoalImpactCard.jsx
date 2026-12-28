import { Target } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from './InsightCard.jsx'

const textoMeses = (n) => `${n} ${n === 1 ? 'mês' : 'meses'}`

function BarraMeses({ rotulo, meses, maximo, tom }) {
  const largura = maximo > 0 ? Math.max(8, Math.round((meses / maximo) * 100)) : 0
  return (
    <div className="insights-impact__bar">
      <span>{rotulo}</span>
      <span className="insights-impact__track" aria-hidden>
        <span className={`insights-impact__fill insights-impact__fill--${tom}`} style={{ width: `${largura}%` }} />
      </span>
      <strong>{textoMeses(meses)}</strong>
    </div>
  )
}

/** O que as economias sugeridas fariam pelas suas metas (tempo para concluir). */
export function GoalImpactCard({ impacto }) {
  if (!impacto?.metas?.length) return null
  return (
    <InsightCard
      title="Impacto nas suas metas"
      subtitle={`Se você economizar ${formatCurrency(impacto.economiaMensal)} por mês com as sugestões`}
      icon={<Target size={18} />}
      tone="success"
      className="insights-area--impact"
    >
      <ul className="insights-impact">
        {impacto.metas.map((meta) => {
          const maximo = Math.max(meta.mesesNoRitmo ?? 0, meta.mesesComEconomia ?? 0, 1)
          return (
            <li key={meta.metaId} className="insights-impact__item">
              <div className="insights-impact__head">
                <strong>{meta.nome}</strong>
                <span className="insights-muted">Faltam {formatCurrency(meta.restante)}</span>
              </div>
              {meta.mesesNoRitmo != null ? (
                <div
                  className="insights-impact__bars"
                  role="img"
                  aria-label={`${meta.nome}: ${textoMeses(meta.mesesNoRitmo)} no ritmo atual e ${textoMeses(meta.mesesComEconomia)} com a economia`}
                >
                  <BarraMeses rotulo="No ritmo atual" meses={meta.mesesNoRitmo} maximo={maximo} tom="now" />
                  <BarraMeses rotulo="Com a economia" meses={meta.mesesComEconomia} maximo={maximo} tom="save" />
                </div>
              ) : (
                <p>
                  Sem aportes recentes. Com a economia, você concluiria em{' '}
                  <strong>{textoMeses(meta.mesesComEconomia)}</strong>.
                </p>
              )}
              {meta.mesesNoRitmo != null ? (
                <p>
                  No ritmo atual ({formatCurrency(meta.ritmoMensal)}/mês):{' '}
                  <strong>{textoMeses(meta.mesesNoRitmo)}</strong>. Com a economia:{' '}
                  <strong>{textoMeses(meta.mesesComEconomia)}</strong>
                  {meta.mesesAntecipados > 0 ? `, ${textoMeses(meta.mesesAntecipados)} mais cedo.` : '.'}
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>
    </InsightCard>
  )
}
