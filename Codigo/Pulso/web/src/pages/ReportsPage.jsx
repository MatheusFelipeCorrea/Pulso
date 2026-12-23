import { useState } from 'react'
import { useReports } from '@/hooks/useReports.js'
import { ReportPeriodFilter } from '@/components/features/reports/ReportPeriodFilter.jsx'
import { ReportSection } from '@/components/features/reports/ReportSection.jsx'
import { ReportComparisonCards } from '@/components/features/reports/ReportComparisonCards.jsx'
import { MonthComparisonChart } from '@/components/features/reports/MonthComparisonChart/MonthComparisonChart.jsx'
import { ReportResourceChart } from '@/components/features/reports/ReportResourceChart.jsx'
import {
  BalanceEvolutionChart,
  BalanceModeToggle,
} from '@/components/features/reports/BalanceEvolutionChart/BalanceEvolutionChart.jsx'
import { ReportTopExpenses, ReportTopExpensesLink } from '@/components/features/reports/ReportTopExpenses.jsx'
import { ReportQuickMetrics } from '@/components/features/reports/ReportQuickMetrics.jsx'
import { ReportCategoryAnalysis } from '@/components/features/reports/ReportCategoryAnalysis.jsx'
import { ReportExportMenu } from '@/components/features/reports/ReportExportMenu.jsx'
import { linkTransacoesDoPeriodo } from '@/utils/reportUtils.js'

const temValor = (lista, campos) => lista.some((item) => campos.some((campo) => Number(item[campo]) !== 0))

export default function ReportsPage() {
  const { filtro, params, setFiltro, data, loading, error, recarregar } = useReports()
  const [modoSaldo, setModoSaldo] = useState('mes')

  const periodo = data?.periodo
  const comparativo = data?.comparativo
  const serie = data?.serieMensal ?? []
  const recursos = data?.gastosPorRecurso ?? []
  const maioresGastos = data?.maioresGastos ?? []
  const categorias = data?.categoriasDisponiveis ?? []
  const mesesDestaque = periodo?.meses ?? []

  const semMovimento =
    !!comparativo && Number(comparativo.receitas.atual) === 0 && Number(comparativo.despesas.atual) === 0
  const estado = { loading: loading && !data, error, onRetry: recarregar }
  const rotuloPeriodo = periodo?.rotulo ?? ''
  const subtituloSerie = filtro.periodo === 'mes' ? 'Últimos 6 meses · mês escolhido em destaque' : rotuloPeriodo

  return (
    <div className="reports-page" aria-busy={loading}>
      <header className="reports-page__header">
        <div className="reports-page__intro">
          <h1>Relatórios</h1>
          <p>Analise sua evolução financeira</p>
        </div>
        <div className="reports-page__actions">
          <ReportPeriodFilter filtro={filtro} onChange={setFiltro} loading={loading} />
          <ReportExportMenu
            filtro={filtro}
            params={params}
            resumo={data}
            disabled={!data || loading || Boolean(error)}
          />
        </div>
      </header>

      <div className={`reports-layout${loading && data ? ' reports-layout--refreshing' : ''}`}>
        <ReportSection
          title="Resumo do período"
          subtitle={periodo ? `${periodo.rotulo} comparado com ${periodo.anterior.rotulo}` : null}
          className="reports-card--plain reports-area--compare"
          {...estado}
        >
          <ReportComparisonCards comparativo={comparativo} periodo={periodo} />
        </ReportSection>

        <ReportSection
          title="Receitas x Despesas"
          subtitle={subtituloSerie}
          className="reports-area--flow"
          empty={!temValor(serie, ['receitas', 'despesas'])}
          {...estado}
        >
          <MonthComparisonChart serie={serie} mesesDestaque={mesesDestaque} totais={comparativo} />
        </ReportSection>

        <ReportSection
          title="Gastos por recurso"
          subtitle={rotuloPeriodo}
          className="reports-area--resources"
          empty={!temValor(recursos, ['valor'])}
          emptyMessage="Nenhuma despesa neste período."
          {...estado}
        >
          <ReportResourceChart recursos={recursos} />
        </ReportSection>

        <ReportSection
          title="Evolução do saldo"
          subtitle={subtituloSerie}
          className="reports-area--balance"
          actions={<BalanceModeToggle modo={modoSaldo} onChange={setModoSaldo} />}
          empty={!temValor(serie, ['saldo', 'saldoAcumulado'])}
          {...estado}
        >
          <BalanceEvolutionChart serie={serie} modo={modoSaldo} />
        </ReportSection>

        <ReportSection
          title="Métricas rápidas"
          subtitle={rotuloPeriodo}
          className="reports-area--metrics"
          empty={semMovimento}
          {...estado}
        >
          <ReportQuickMetrics metricas={data?.metricas} />
        </ReportSection>

        <ReportSection
          title="Análise por categoria"
          subtitle="Evolução mensal dos gastos de uma categoria"
          className="reports-area--category"
          empty={!categorias.length}
          emptyMessage="Nenhuma categoria com gastos neste período."
          {...estado}
        >
          <ReportCategoryAnalysis
            categorias={categorias}
            params={params}
            anteriorRotulo={periodo?.anterior?.rotulo ?? 'período anterior'}
            mesesDestaque={mesesDestaque}
          />
        </ReportSection>

        <ReportSection
          title="Maiores gastos"
          subtitle={rotuloPeriodo}
          className="reports-area--top"
          actions={maioresGastos.length ? <ReportTopExpensesLink to={linkTransacoesDoPeriodo(periodo)} /> : null}
          empty={!maioresGastos.length}
          emptyMessage="Nenhuma despesa neste período."
          {...estado}
        >
          <ReportTopExpenses gastos={maioresGastos} />
        </ReportSection>
      </div>
    </div>
  )
}
