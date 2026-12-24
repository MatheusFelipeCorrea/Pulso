import { useMemo } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '@/components/features/reports/reportChartTheme.js'
import { diaMes } from '@/utils/insightUtils.js'

function ScoreTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.rotulo}</span>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--balance">
        <span>Score</span>
        <strong>{ponto.score}</strong>
      </div>
    </div>
  )
}

/** Linha com o score dos últimos 30 dias. Com menos de 2 pontos mostra só um aviso. */
export function ScoreHistoryChart({ pontos = [] }) {
  const palette = useReportChartPalette()
  const dados = useMemo(
    () => pontos.map((p) => ({ eixo: diaMes(p.data), rotulo: diaMes(p.data), score: p.score })),
    [pontos]
  )

  if (dados.length < 2) {
    return (
      <p className="insights-muted insights-score-history__empty">
        A evolução do score aparece depois de alguns dias de uso.
      </p>
    )
  }

  const resumo = dados.map((d) => `${d.rotulo}: ${d.score}`).join('; ')

  return (
    <div className="insights-score-history" role="img" aria-label={`Evolução do score nos últimos 30 dias. ${resumo}`}>
      <ResponsiveContainer width="100%" height={150}>
        <LineChart data={dados} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
          <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="eixo"
            tick={{ fill: palette.tick, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 50, 100]}
            tick={{ fill: palette.tick, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<ScoreTooltip />} cursor={{ stroke: palette.zero }} {...CHART_TOOLTIP_PROPS} />
          <Line
            type="monotone"
            dataKey="score"
            stroke={palette.balance}
            strokeWidth={2.5}
            dot={{ r: 2.5, fill: palette.balance, stroke: palette.dotStroke, strokeWidth: 1.5 }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
