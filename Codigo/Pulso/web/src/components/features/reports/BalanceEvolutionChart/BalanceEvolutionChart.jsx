import { useId, useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { formatEixoMoeda, formatMesEixo, serieAtravessaAnos } from '@/utils/reportUtils.js'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '../reportChartTheme.js'

const BALANCE_MODES = [
  { value: 'mes', label: 'Do mês', titulo: 'Saldo do mês', campo: 'saldo' },
  { value: 'acumulado', label: 'Acumulado', titulo: 'Saldo acumulado', campo: 'saldoAcumulado' },
]

function BalanceTooltip({ active, payload, titulo }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.rotulo}</span>
      <div
        className={`reports-chart-tooltip__row reports-chart-tooltip__row--${ponto.valor < 0 ? 'expense' : 'balance'}`}
      >
        <span>{titulo}</span>
        <strong>{formatCurrency(ponto.valor)}</strong>
      </div>
    </div>
  )
}

/** Fração (0–1, de cima para baixo) onde o zero cai no gráfico; separa as cores positiva e negativa. */
function offsetDoZero(valores) {
  const max = Math.max(0, ...valores)
  const min = Math.min(0, ...valores)
  if (max === min) return 1
  return max / (max - min)
}

function PontoSaldo({ cx, cy, payload, palette, raio = 3.5 }) {
  if (cx == null || cy == null) return null
  const cor = payload.valor < 0 ? palette.negative : palette.balance
  return <circle cx={cx} cy={cy} r={raio} fill={cor} stroke={palette.dotStroke} strokeWidth={2} />
}

/** Área com a evolução do saldo (do mês ou acumulado); abaixo de zero fica vermelho. */
export function BalanceEvolutionChart({ serie = [], modo = 'mes' }) {
  const palette = useReportChartPalette()
  const gradientId = useId().replace(/:/g, '')
  const config = BALANCE_MODES.find((m) => m.value === modo) ?? BALANCE_MODES[0]

  const dados = useMemo(() => {
    const comAno = serieAtravessaAnos(serie)
    return serie.map((item) => ({
      eixo: formatMesEixo(item.mes, comAno),
      rotulo: formatMesEixo(item.mes, true),
      valor: Number(item[config.campo]),
    }))
  }, [serie, config.campo])

  const offset = offsetDoZero(dados.map((d) => d.valor))
  const ultimo = dados[dados.length - 1]
  const resumo = dados.map((d) => `${d.rotulo}: ${formatCurrency(d.valor)}`).join('; ')

  return (
    <div className="reports-chart">
      {ultimo ? (
        <div className="reports-chart__totals">
          <span className={`reports-chart__total reports-chart__total--${ultimo.valor < 0 ? 'expense' : 'balance'}`}>
            <span>{config.titulo} em {ultimo.rotulo}</span>
            <strong>{formatCurrency(ultimo.valor)}</strong>
          </span>
        </div>
      ) : null}
      <div className="reports-chart__scroll" role="img" aria-label={`${config.titulo} por mês. ${resumo}`}>
        <div className="reports-chart__inner" style={{ minWidth: dados.length * 44 }}>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={dados} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id={`${gradientId}-stroke`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset={offset} stopColor={palette.balance} />
                  <stop offset={offset} stopColor={palette.negative} />
                </linearGradient>
                <linearGradient id={`${gradientId}-fill`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset={0} stopColor={palette.balance} stopOpacity={0.3} />
                  <stop offset={offset} stopColor={palette.balance} stopOpacity={0.03} />
                  <stop offset={offset} stopColor={palette.negative} stopOpacity={0.03} />
                  <stop offset={1} stopColor={palette.negative} stopOpacity={0.26} />
                </linearGradient>
              </defs>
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
                width={66}
                domain={[(min) => Math.min(0, min), (max) => Math.max(0, max)]}
              />
              <ReferenceLine
                y={0}
                stroke={palette.zero}
                strokeDasharray="5 5"
                label={{ value: 'R$ 0', position: 'insideTopRight', fill: palette.tick, fontSize: 10 }}
              />
              <Tooltip
                content={<BalanceTooltip titulo={config.titulo} />}
                cursor={{ stroke: palette.zero, strokeDasharray: '4 4' }}
                {...CHART_TOOLTIP_PROPS}
              />
              <Area
                type="monotone"
                dataKey="valor"
                baseValue={0}
                name={config.titulo}
                stroke={`url(#${gradientId}-stroke)`}
                fill={`url(#${gradientId}-fill)`}
                strokeWidth={2.5}
                dot={<PontoSaldo palette={palette} />}
                activeDot={<PontoSaldo palette={palette} raio={5.5} />}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export function BalanceModeToggle({ modo, onChange }) {
  return (
    <div className="reports-segmented" role="radiogroup" aria-label="Exibir saldo">
      {BALANCE_MODES.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={modo === m.value}
          aria-label={m.titulo}
          className="reports-segmented__option"
          onClick={() => onChange(m.value)}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}
