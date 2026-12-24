import { TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { InsightCard } from './InsightCard.jsx'

/** Projeção do saldo em 3, 6 e 12 meses nos cenários otimista, ritmo atual e pessimista. */
export function ProjectionsCard({ projecoes }) {
  if (!projecoes) return null
  const { cenarios, base, diasAteNegativo } = projecoes
  const meses = cenarios[0]?.horizontes ?? []
  return (
    <InsightCard
      title="Projeções"
      subtitle={`Com base na média de receitas (${formatCurrency(base.receitaMedia)}) e despesas (${formatCurrency(base.despesaMedia)}) dos últimos meses`}
      icon={<TrendingUp size={18} />}
      className="insights-area--projections"
    >
      <div className="insights-table-wrap">
        <table className="insights-table">
          <caption className="insights-sr">Saldo projetado por cenário</caption>
          <thead>
            <tr>
              <th scope="col">Cenário</th>
              <th scope="col">Por mês</th>
              {meses.map((h) => (
                <th key={h.meses} scope="col">
                  {h.meses} meses
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cenarios.map((c) => (
              <tr key={c.id} className={c.id === 'atual' ? 'insights-table__row--current' : undefined}>
                <th scope="row">{c.rotulo}</th>
                <td className={c.saldoMensal < 0 ? 'insights-neg' : 'insights-pos'}>{formatCurrency(c.saldoMensal)}</td>
                {c.horizontes.map((h) => (
                  <td key={h.meses} className={h.saldo < 0 ? 'insights-neg' : undefined}>
                    {formatCurrency(h.saldo)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {diasAteNegativo != null && diasAteNegativo > 0 ? (
        <p className="insights-note">No ritmo atual, o saldo fica negativo em cerca de {diasAteNegativo} dias.</p>
      ) : null}
    </InsightCard>
  )
}
