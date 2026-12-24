import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import * as reportService from '@/services/reportService.js'
import {
  formatEixoMoeda,
  formatMesEixo,
  formatPercentual,
  serieAtravessaAnos,
  tomVariacao,
} from '@/utils/reportUtils.js'
import { CHART_TOOLTIP_PROPS, useReportChartPalette } from './reportChartTheme.js'

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const ponto = payload[0].payload
  return (
    <div className="reports-chart-tooltip">
      <span className="reports-chart-tooltip__title">{ponto.rotulo}</span>
      <div className="reports-chart-tooltip__row">
        <span>Gasto</span>
        <strong>{formatCurrency(ponto.valor)}</strong>
      </div>
    </div>
  )
}

function textoVariacao(analise) {
  if (analise.variacaoPercentual == null) return Number(analise.atual) > 0 ? 'Novo' : 'Sem variação'
  if (analise.variacaoPercentual === 0) return 'Sem variação'
  return formatPercentual(analise.variacaoPercentual, { sinal: true })
}

/**
 * Bloco de análise por categoria: o usuário escolhe a categoria e vê os gastos mês a mês.
 * Busca a série sob demanda; trocar categoria ou período cancela a busca anterior.
 */
export function ReportCategoryAnalysis({ categorias = [], params, anteriorRotulo, mesesDestaque = [] }) {
  const palette = useReportChartPalette()
  const [escolhida, setEscolhida] = useState(null)
  const [estado, setEstado] = useState({ analise: null, loading: false, error: null })
  const [tentativa, setTentativa] = useState(0)

  const categoriaId = categorias.some((c) => c.id === escolhida) ? escolhida : (categorias[0]?.id ?? null)
  const paramsKey = JSON.stringify(params)

  useEffect(() => {
    if (!categoriaId) return undefined
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- inicia a busca da categoria escolhida
    setEstado((atual) => ({ ...atual, loading: true, error: null }))
    reportService
      .obterAnaliseCategoria(categoriaId, JSON.parse(paramsKey), { signal: controller.signal })
      .then((analise) => setEstado({ analise, loading: false, error: null }))
      .catch((err) => {
        if (controller.signal.aborted) return
        setEstado({
          analise: null,
          loading: false,
          error: err.response?.data?.message ?? 'Não foi possível carregar a categoria.',
        })
      })
    return () => controller.abort()
  }, [categoriaId, paramsKey, tentativa])

  const options = useMemo(
    () =>
      categorias.map((c) => ({
        value: c.id,
        label: c.nome,
        icon: resolveBadgeIcon(c.icone ?? 'Tag', { size: 'lg' }),
        iconColor: c.cor,
        trailingText: formatCurrency(Number(c.total)),
      })),
    [categorias]
  )

  const { analise, loading, error } = estado
  const cor = analise?.categoria?.cor ?? palette.balance

  const dados = useMemo(() => {
    const serie = analise?.serie ?? []
    const comAno = serieAtravessaAnos(serie)
    return serie.map((item) => ({
      mes: item.mes,
      eixo: formatMesEixo(item.mes, comAno),
      rotulo: formatMesEixo(item.mes, true),
      valor: Number(item.valor),
    }))
  }, [analise])

  if (!categorias.length) return null

  const tom = tomVariacao(analise?.variacaoPercentual, { inverso: true })
  const resumo = dados.map((d) => `${d.rotulo}: ${formatCurrency(d.valor)}`).join('; ')
  const destaque = new Set(mesesDestaque)
  const opacidade = (mes) => (destaque.size === 0 || destaque.has(mes) ? 1 : 0.35)

  return (
    <div className="reports-category">
      <div className="reports-category__top">
        <Select
          className="reports-category__select"
          options={options}
          value={categoriaId}
          onChange={setEscolhida}
        />
        {analise ? (
          <dl className="reports-category__stats">
            <div>
              <dt>Total</dt>
              <dd>{formatCurrency(Number(analise.total))}</dd>
            </div>
            <div>
              <dt>Média/mês</dt>
              <dd>{formatCurrency(Number(analise.mediaMensal))}</dd>
            </div>
            <div>
              <dt>vs {anteriorRotulo}</dt>
              <dd>
                <span className={`reports-variation reports-variation--${tom}`}>{textoVariacao(analise)}</span>
              </dd>
            </div>
          </dl>
        ) : null}
      </div>

      {loading && !analise ? (
        <SpinnerDots center label="Carregando categoria..." />
      ) : error ? (
        <ErrorState
          variant="inline"
          size="compact"
          title="Não foi possível carregar"
          message={error}
          onRetry={() => setTentativa((n) => n + 1)}
        />
      ) : analise ? (
        <div className="reports-category__content" aria-busy={loading}>
          <div className="reports-chart" role="img" aria-label={`Gastos com ${analise.categoria.nome} por mês. ${resumo}`}>
            <div className="reports-chart__scroll">
              <div className="reports-chart__inner" style={{ minWidth: dados.length * 44 }}>
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={dados} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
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
                    <Tooltip content={<CategoryTooltip />} cursor={{ fill: palette.cursor, radius: 8 }} {...CHART_TOOLTIP_PROPS} />
                    <Bar dataKey="valor" name="Gasto" fill={cor} radius={[6, 6, 2, 2]} maxBarSize={34}>
                      {dados.map((d) => (
                        <Cell key={d.mes} fillOpacity={opacidade(d.mes)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
