import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartColumn } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '@/components/features/reports/reportChartTheme.js'
import { InsightCard } from './InsightCard.jsx'
import { nomeDoMes, rotuloMes } from '@/utils/insightUtils.js'

function SerieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.rotulo}</span>
      <div className="reports-chart-tooltip__row">
        <span>Receitas</span>
        <strong>{formatCurrency(ponto.receitas)}</strong>
      </div>
      <div className="reports-chart-tooltip__row">
        <span>Despesas</span>
        <strong>{formatCurrency(ponto.despesas)}</strong>
      </div>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--balance">
        <span>Saldo</span>
        <strong>{formatCurrency(ponto.saldo)}</strong>
      </div>
    </div>
  )
}

const compacto = (valor) => {
  const n = Number(valor) || 0
  if (Math.abs(n) >= 1000) {
    return `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
  }
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
}

/** Barras dos últimos meses: a base numérica que a análise usa para comparar o mês. */
export function MonthSeriesCard({ serie = [], mes }) {
  const palette = useReportChartPalette()
  const dados = useMemo(
    () =>
      serie.slice(-6).map((item) => ({
        ...item,
        rotulo: nomeDoMes(item.mes).slice(0, 3),
        atual: item.mes === mes,
      })),
    [serie, mes]
  )
  const temMovimento = dados.some((item) => item.receitas > 0 || item.despesas > 0)

  if (!temMovimento) return null

  const resumo = dados
    .map(
      (item) =>
        `${rotuloMes(item.mes)}: receitas ${formatCurrency(item.receitas)}, despesas ${formatCurrency(item.despesas)}`
    )
    .join('; ')

  return (
    <InsightCard
      title="Últimos meses"
      subtitle="Receitas e despesas que a análise usa para comparar o seu ritmo"
      icon={<ChartColumn size={18} />}
      tone="primary"
      className="insights-area--serie"
    >
      <div className="insights-serie" role="img" aria-label={`Receitas e despesas dos últimos meses. ${resumo}`}>
        <ResponsiveContainer width="100%" height={148}>
          <BarChart data={dados} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={4}>
            <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="rotulo" tick={{ fill: palette.tick, fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis
              tick={{ fill: palette.tick, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={compacto}
            />
            <Tooltip content={<SerieTooltip />} cursor={{ fill: palette.cursor }} {...CHART_TOOLTIP_PROPS} />
            <Bar dataKey="receitas" name="Receitas" radius={[6, 6, 0, 0]} maxBarSize={28}>
              {dados.map((item) => (
                <Cell key={`in-${item.mes}`} fill={palette.income} fillOpacity={item.atual ? 1 : 0.45} />
              ))}
            </Bar>
            <Bar dataKey="despesas" name="Despesas" radius={[6, 6, 0, 0]} maxBarSize={28}>
              {dados.map((item) => (
                <Cell key={`out-${item.mes}`} fill={palette.expense} fillOpacity={item.atual ? 1 : 0.45} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="insights-serie__legend">
        <span>
          <i className="insights-serie__dot insights-serie__dot--in" /> Receitas
        </span>
        <span>
          <i className="insights-serie__dot insights-serie__dot--out" /> Despesas
        </span>
        <span className="insights-muted">O mês selecionado aparece em destaque.</span>
      </div>
    </InsightCard>
  )
}
