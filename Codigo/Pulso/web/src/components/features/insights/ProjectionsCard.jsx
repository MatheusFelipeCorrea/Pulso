import { useMemo } from 'react'
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '@/components/features/reports/reportChartTheme.js'
import { InsightCard } from './InsightCard.jsx'

const CENARIO_UI = {
  otimista: {
    tom: 'success',
    icone: TrendingUp,
    dica: 'Receitas 5% acima e gastos 10% abaixo da média',
  },
  atual: {
    tom: 'primary',
    icone: Minus,
    dica: 'Mantendo a média de receitas e despesas dos últimos meses',
  },
  pessimista: {
    tom: 'danger',
    icone: TrendingDown,
    dica: 'Receitas 5% abaixo e gastos 10% acima da média',
  },
}

function corDoCenario(id, palette) {
  if (id === 'otimista') return palette.income
  if (id === 'pessimista') return palette.expense
  return palette.balance
}

function pontosDoCenario(saldoInicial, cenario) {
  return [
    { eixo: 'Hoje', rotulo: 'Saldo de hoje', saldo: Number(saldoInicial) || 0 },
    ...cenario.horizontes.map((h) => ({
      eixo: `${h.meses}m`,
      rotulo: `Em ${h.meses} meses`,
      saldo: Number(h.saldo) || 0,
    })),
  ]
}

function CenarioTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.rotulo}</span>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--balance">
        <span>Saldo</span>
        <strong>{formatCurrency(ponto.saldo)}</strong>
      </div>
    </div>
  )
}

function CenarioCard({ cenario, saldoInicial, palette }) {
  const ui = CENARIO_UI[cenario.id] ?? CENARIO_UI.atual
  const Icone = ui.icone
  const cor = corDoCenario(cenario.id, palette)
  const dados = useMemo(() => pontosDoCenario(saldoInicial, cenario), [saldoInicial, cenario])
  const resumo = dados.map((p) => `${p.rotulo}: ${formatCurrency(p.saldo)}`).join('; ')

  return (
    <article className={`insights-cenario insights-cenario--${ui.tom}`} aria-label={`Cenário ${cenario.rotulo}`}>
      <header className="insights-cenario__head">
        <span className="insights-cenario__icon" aria-hidden><Icone size={16} /></span>
        <div>
          <h3 className="insights-cenario__title">{cenario.rotulo}</h3>
          <p className="insights-cenario__hint">{ui.dica}</p>
        </div>
      </header>
      <div
        className="insights-cenario__chart"
        role="img"
        aria-label={`Saldo projetado no cenário ${cenario.rotulo}. ${resumo}`}
      >
        <ResponsiveContainer width="100%" height={72}>
          <AreaChart data={dados} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
            <Tooltip content={<CenarioTooltip />} {...CHART_TOOLTIP_PROPS} />
            <Area
              type="monotone"
              dataKey="saldo"
              stroke={cor}
              fill={cor}
              fillOpacity={0.18}
              strokeWidth={2}
              dot={{ r: 2.5, fill: cor, stroke: palette.dotStroke, strokeWidth: 1 }}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="insights-cenario__month">
        <span>Por mês</span>
        <strong className={cenario.saldoMensal < 0 ? 'insights-neg' : 'insights-pos'}>
          {formatCurrency(cenario.saldoMensal)}
        </strong>
      </p>
      <dl className="insights-cenario__horizons">
        {cenario.horizontes.map((h) => (
          <div key={h.meses}>
            <dt>Em {h.meses} meses</dt>
            <dd className={h.saldo < 0 ? 'insights-neg' : undefined}>{formatCurrency(h.saldo)}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}

/** Projeção do saldo em 3, 6 e 12 meses nos cenários otimista, ritmo atual e pessimista. */
export function ProjectionsCard({ projecoes }) {
  const palette = useReportChartPalette()
  if (!projecoes) return null
  const { cenarios = [], base, diasAteNegativo, saldoInicial } = projecoes
  return (
    <InsightCard
      title="Projeção para os próximos meses"
      subtitle={`Se o ritmo continuar parecido com a média recente: entram ${formatCurrency(base.receitaMedia)} e saem ${formatCurrency(base.despesaMedia)} por mês`}
      icon={<TrendingUp size={18} />}
      tone="primary"
      className="insights-area--projections"
    >
      <div className="insights-cenarios">
        {cenarios.map((cenario) => (
          <CenarioCard key={cenario.id} cenario={cenario} saldoInicial={saldoInicial} palette={palette} />
        ))}
      </div>
      {diasAteNegativo != null && diasAteNegativo > 0 ? (
        <p className="insights-note">No ritmo atual, o saldo fica negativo em cerca de {diasAteNegativo} dias.</p>
      ) : null}
    </InsightCard>
  )
}
