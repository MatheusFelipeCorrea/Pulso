import { useMemo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { MapPinned } from 'lucide-react'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from '@/components/features/reports/reportChartTheme.js'
import { InsightCard } from './InsightCard.jsx'
import { percentualDaRenda, rendaDoPainel, textoPercentual } from '@/utils/insightUtils.js'

const CORES = ['#7C3AED', '#F87171', '#34D399', '#F59E0B', '#60A5FA', '#F472B6', '#A78BFA', '#FB923C']

function FatiaTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.nome}</span>
      <div className="reports-chart-tooltip__row reports-chart-tooltip__row--balance">
        <span>Gasto</span>
        <strong>{formatCurrency(ponto.valor)}</strong>
      </div>
      <div className="reports-chart-tooltip__row">
        <span>Da renda</span>
        <strong>{textoPercentual(ponto.daRenda)}</strong>
      </div>
    </div>
  )
}

/** Mapa compacto de para onde a renda foi. */
export function SpendingMap({ painel }) {
  const palette = useReportChartPalette()
  const renda = rendaDoPainel(painel)
  const categorias = (painel?.categorias ?? []).filter((c) => c.atual > 0)
  const despesas = Number(painel?.resumo?.despesas) || 0
  const dados = useMemo(() => {
    const fatias = categorias.map((c, i) => ({
      nome: c.nome,
      valor: Number(c.atual) || 0,
      daRenda: c.percentualDaRenda ?? percentualDaRenda(c.atual, renda.valor),
      doMes: c.percentualDoMes,
      cor: CORES[i % CORES.length],
    }))
    const mapeado = fatias.reduce((acc, item) => acc + item.valor, 0)
    const resto = Math.round((despesas - mapeado) * 100) / 100
    if (resto > 1) {
      fatias.push({
        nome: 'Outros',
        valor: resto,
        daRenda: percentualDaRenda(resto, renda.valor),
        doMes: despesas > 0 ? Math.round((resto / despesas) * 1000) / 10 : 0,
        cor: '#71717A',
      })
    }
    return fatias
  }, [categorias, despesas, renda.valor])
  const total = despesas > 0 ? despesas : dados.reduce((acc, item) => acc + item.valor, 0)
  const resumo = dados.map((d) => `${d.nome}: ${formatCurrency(d.valor)}`).join('; ')

  return (
    <InsightCard
      title="Para onde a renda foi"
      subtitle="Quanto cada categoria representa da renda que entrou"
      icon={<MapPinned size={18} />}
      tone="primary"
      className="insights-area--map"
    >
      {dados.length === 0 ? (
        <p className="insights-muted">Sem gastos por categoria neste mês.</p>
      ) : (
        <div className="insights-map">
          <div className="insights-map__chart" role="img" aria-label={`Distribuição dos gastos. ${resumo}`}>
            <ResponsiveContainer width="100%" height={188}>
              <PieChart>
                <Pie data={dados} dataKey="valor" nameKey="nome" innerRadius={52} outerRadius={78} paddingAngle={2}>
                  {dados.map((item) => (
                    <Cell key={item.nome} fill={item.cor} stroke={palette.dotStroke} strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<FatiaTooltip />} {...CHART_TOOLTIP_PROPS} />
              </PieChart>
            </ResponsiveContainer>
            <div className="insights-map__center">
              <span>Gastos</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
          </div>
          <ul className="insights-map__list">
            {dados.map((item) => (
              <li key={item.nome}>
                <span>
                  <i style={{ background: item.cor }} />
                  {item.nome}
                </span>
                <strong>{formatCurrency(item.valor)}</strong>
                <em>{textoPercentual(item.daRenda)} da renda</em>
              </li>
            ))}
          </ul>
        </div>
      )}
    </InsightCard>
  )
}
