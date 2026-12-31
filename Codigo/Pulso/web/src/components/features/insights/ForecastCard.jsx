import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarClock } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Tooltip as DsTooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '@/components/features/reports/reportChartTheme.js'
import { InsightCard } from './InsightCard.jsx'

const CONFIANCA = {
  alta: 'Confiança alta: já passou da metade do mês.',
  media: 'Confiança média: o mês ainda está no começo.',
  baixa: 'Confiança baixa: poucos dias de dados, a previsão pode mudar bastante.',
}

const ITENS = [
  { chave: 'despesasAteHoje', rotulo: 'Despesas até hoje' },
  { chave: 'despesasPrevistas', rotulo: 'Despesas previstas no mês' },
  { chave: 'receitasPrevistas', rotulo: 'Receitas previstas' },
]

const compacto = (valor) => {
  const n = Number(valor) || 0
  if (Math.abs(n) >= 1000) {
    return `${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
  }
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 })
}

function PrevisaoTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.rotulo}</span>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--balance">
        <span>Valor</span>
        <strong>{formatCurrency(ponto.valor)}</strong>
      </div>
    </div>
  )
}

/** Previsão de fechamento do mês corrente: ritmo de gastos variáveis + assinaturas pendentes. */
export function ForecastCard({ previsao }) {
  const palette = useReportChartPalette()
  const dados = useMemo(() => {
    if (!previsao) return []
    return [
      { chave: 'ateHoje', rotulo: 'Até hoje', eixo: 'Até hoje', valor: previsao.despesasAteHoje, cor: palette.balance },
      {
        chave: 'previstas',
        rotulo: 'Despesas previstas',
        eixo: 'Previstas',
        valor: previsao.despesasPrevistas,
        cor: palette.expense,
      },
      {
        chave: 'receitas',
        rotulo: 'Receitas previstas',
        eixo: 'Receitas',
        valor: previsao.receitasPrevistas,
        cor: palette.income,
      },
    ]
  }, [previsao, palette])

  if (!previsao) return null
  const negativo = previsao.resultadoPrevisto < 0
  const resumo = dados.map((d) => `${d.rotulo}: ${formatCurrency(d.valor)}`).join('; ')

  return (
    <InsightCard
      title="Como o mês deve fechar"
      subtitle={`Faltam ${previsao.diasRestantes} ${previsao.diasRestantes === 1 ? 'dia' : 'dias'} para o fim do mês`}
      icon={<CalendarClock size={18} />}
      tone="primary"
      className="insights-area--forecast"
      actions={
        <DsTooltip content={CONFIANCA[previsao.confianca]} position="left">
          <span className={`insights-confidence insights-confidence--${previsao.confianca}`}>
            Confiança {previsao.confianca}
          </span>
        </DsTooltip>
      }
    >
      <div className="insights-forecast-chart" role="img" aria-label={`Previsão do mês. ${resumo}`}>
        <ResponsiveContainer width="100%" height={132}>
          <BarChart data={dados} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%">
            <CartesianGrid stroke={palette.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="eixo" tick={{ fill: palette.tick, fontSize: 13 }} tickLine={false} axisLine={false} />
            <YAxis
              tick={{ fill: palette.tick, fontSize: 13 }}
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={compacto}
            />
            <Tooltip content={<PrevisaoTooltip />} cursor={{ fill: palette.cursor }} {...CHART_TOOLTIP_PROPS} />
            <Bar dataKey="valor" name="Valor" radius={[6, 6, 0, 0]} maxBarSize={36}>
              {dados.map((item) => (
                <Cell key={item.chave} fill={item.cor} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <dl className="insights-forecast">
        {ITENS.map((item) => (
          <div key={item.chave} className="insights-forecast__tile">
            <dt>{item.rotulo}</dt>
            <dd>{formatCurrency(previsao[item.chave])}</dd>
          </div>
        ))}
        <div
          className={`insights-forecast__tile insights-forecast__tile--result insights-forecast__result--${negativo ? 'neg' : 'pos'}`}
        >
          <dt>Resultado previsto do mês</dt>
          <dd>{formatCurrency(previsao.resultadoPrevisto)}</dd>
        </div>
      </dl>
      <p className="insights-note">
        Saldo previsto no fim do mês: {formatCurrency(previsao.saldoPrevistoFimMes)}.
        {previsao.assinaturasPendentes > 0
          ? ` Inclui ${formatCurrency(previsao.assinaturasPendentes)} de assinaturas que ainda devem ser cobradas neste mês.`
          : ''}
      </p>
    </InsightCard>
  )
}
