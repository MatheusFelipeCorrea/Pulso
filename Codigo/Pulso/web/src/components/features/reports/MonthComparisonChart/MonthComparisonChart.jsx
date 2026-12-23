import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatEixoMoeda, formatMesEixo, serieAtravessaAnos } from '@/utils/reportUtils.js'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '../reportChartTheme.js'

function IncomeExpenseTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  const saldo = ponto.receitas - ponto.despesas
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.rotulo}</span>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--income">
        <span>Receitas</span>
        <strong>{formatCurrency(ponto.receitas)}</strong>
      </div>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--expense">
        <span>Despesas</span>
        <strong>{formatCurrency(ponto.despesas)}</strong>
      </div>
      <div
        className={`reports-chart-tooltip__row reports-chart-tooltip__row--divider reports-chart-tooltip__row--${saldo < 0 ? 'expense' : 'balance'}`}
      >
        <span>Saldo</span>
        <strong>{formatCurrency(saldo)}</strong>
      </div>
    </div>
  )
}

/** Barras agrupadas de receitas x despesas por mês; os meses do período escolhido ficam em destaque. */
export function MonthComparisonChart({ serie = [], mesesDestaque = [], totais }) {
  const palette = useReportChartPalette()
  const destaque = useMemo(() => new Set(mesesDestaque), [mesesDestaque])

  const dados = useMemo(() => {
    const comAno = serieAtravessaAnos(serie)
    return serie.map((item) => ({
      mes: item.mes,
      eixo: formatMesEixo(item.mes, comAno),
      rotulo: formatMesEixo(item.mes, true),
      receitas: Number(item.receitas),
      despesas: Number(item.despesas),
    }))
  }, [serie])

  const opacidade = (mes) => (destaque.size === 0 || destaque.has(mes) ? 1 : 0.35)
  const resumo = dados
    .map((d) => `${d.rotulo}: receitas ${formatCurrency(d.receitas)}, despesas ${formatCurrency(d.despesas)}`)
    .join('; ')

  return (
    <div className="reports-chart">
      {totais ? (
        <div className="reports-chart__totals">
          <span className="reports-chart__total reports-chart__total--income">
            <span>Receitas</span>
            <strong>{formatCurrency(Number(totais.receitas.atual))}</strong>
          </span>
          <span className="reports-chart__total reports-chart__total--expense">
            <span>Despesas</span>
            <strong>{formatCurrency(Number(totais.despesas.atual))}</strong>
          </span>
        </div>
      ) : null}
      <div className="reports-chart__scroll" role="img" aria-label={`Receitas e despesas por mês. ${resumo}`}>
        <div className="reports-chart__inner" style={{ minWidth: dados.length * 44 }}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dados} margin={{ top: 8, right: 4, left: -8, bottom: 0 }} barGap={3} barCategoryGap="22%">
              <CartesianGrid stroke={palette.grid} vertical={false} strokeDasharray="4 6" />
              <XAxis
                dataKey="eixo"
                tick={{ fill: palette.tick, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                dy={8}
              />
              <YAxis
                tick={{ fill: palette.tick, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatEixoMoeda}
                width={62}
              />
              <Tooltip content={<IncomeExpenseTooltip />} cursor={{ fill: palette.cursor, radius: 8 }} {...CHART_TOOLTIP_PROPS} />
              <Bar dataKey="receitas" name="Receitas" fill={palette.income} radius={[6, 6, 2, 2]} maxBarSize={22}>
                {dados.map((d) => (
                  <Cell key={d.mes} fillOpacity={opacidade(d.mes)} />
                ))}
              </Bar>
              <Bar dataKey="despesas" name="Despesas" fill={palette.expense} radius={[6, 6, 2, 2]} maxBarSize={22}>
                {dados.map((d) => (
                  <Cell key={d.mes} fillOpacity={opacidade(d.mes)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
