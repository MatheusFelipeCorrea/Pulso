import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Scale } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '@/components/features/reports/reportChartTheme.js'
import { InsightCard } from '../InsightCard.jsx'

const tomDaVariacao = (variacao) => {
  if (variacao == null) return 'neutral'
  if (variacao >= 15) return 'up'
  if (variacao <= -15) return 'down'
  return 'neutral'
}

const compacto = (valor) => {
  const n = Number(valor) || 0
  if (Math.abs(n) >= 1000) {
    return `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
  }
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
}

function CategoriaTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.nome}</span>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--balance">
        <span>Neste mês</span>
        <strong>{formatCurrency(ponto.atual)}</strong>
      </div>
      <div className="reports-chart-tooltip__row">
        <span>Sua média</span>
        <strong>{formatCurrency(ponto.media)}</strong>
      </div>
    </div>
  )
}

/** "Você vs você mesmo": cada categoria contra a média dos 3 meses anteriores. */
export function CategoryComparison({ categorias = [] }) {
  const palette = useReportChartPalette()
  const lista = categorias.filter((c) => c.atual > 0).slice(0, 6)
  const dados = useMemo(
    () =>
      lista.map((c) => ({
        nome: c.nome,
        eixo: c.nome.length > 12 ? `${c.nome.slice(0, 11)}…` : c.nome,
        atual: Number(c.atual) || 0,
        media: Number(c.mediaAnteriores) || 0,
        variacao: c.variacaoMedia,
      })),
    [lista]
  )
  const resumo = dados
    .map((d) => `${d.nome}: neste mês ${formatCurrency(d.atual)}, média ${formatCurrency(d.media)}`)
    .join('; ')

  return (
    <InsightCard
      title="Este mês contra a sua média"
      subtitle="Cada categoria comparada com os 3 meses anteriores"
      icon={<Scale size={18} />}
      tone="primary"
      className="insights-area--categories"
    >
      {lista.length === 0 ? (
        <p className="insights-muted">Sem gastos por categoria neste mês.</p>
      ) : (
        <>
          <div
            className="insights-cat-chart"
            role="img"
            aria-label={`Gastos por categoria neste mês contra a média. ${resumo}`}
          >
            <ResponsiveContainer width="100%" height={Math.max(168, dados.length * 26)}>
              <BarChart data={dados} layout="vertical" margin={{ top: 4, right: 8, bottom: 0, left: 4 }} barGap={2}>
                <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={compacto}
                />
                <YAxis
                  type="category"
                  dataKey="eixo"
                  width={78}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CategoriaTooltip />} cursor={{ fill: palette.cursor }} {...CHART_TOOLTIP_PROPS} />
                <Bar dataKey="atual" name="Neste mês" fill={palette.balance} radius={[0, 6, 6, 0]} maxBarSize={10} />
                <Bar dataKey="media" name="Sua média" fill={palette.zero} radius={[0, 6, 6, 0]} maxBarSize={10} />
              </BarChart>
            </ResponsiveContainer>
            <div className="insights-serie__legend">
              <span>
                <i className="insights-serie__dot insights-serie__dot--now" /> Neste mês
              </span>
              <span>
                <i className="insights-serie__dot insights-serie__dot--avg" /> Sua média
              </span>
            </div>
          </div>
          <ul className="insights-variacoes insights-variacoes--chips">
            {lista.map((c) => {
              const tom = tomDaVariacao(c.variacaoMedia)
              return (
                <li key={c.categoriaId ?? c.nome}>
                  <span>{c.nome}</span>
                  <span className={`insights-category__badge insights-category__badge--${tom}`}>
                    {c.variacaoMedia == null
                      ? 'Novo'
                      : `${c.variacaoMedia > 0 ? '+' : ''}${Math.round(c.variacaoMedia)}%`}
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </InsightCard>
  )
}
