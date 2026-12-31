import { ReportCategoryAnalysis } from '@/components/features/reports/ReportCategoryAnalysis.jsx'
import { ReportDestaque } from '@/components/features/reports/ReportDestaque.jsx'
import { ReportExportMenu } from '@/components/features/reports/ReportExportMenu.jsx'
import { ReportPeriodFilter } from '@/components/features/reports/ReportPeriodFilter.jsx'
import {
  ReportMaioresGastos,
  ReportNumeros,
  ReportRecursos,
  ReportSaldo,
} from '@/components/features/reports/ReportQuadros.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useReports } from '@/hooks/useReports.js'

export default function ReportsPage() {
  const { filtro, params, setFiltro, data, loading, error, recarregar } = useReports()
  const { periodo, comparativo, serieMensal: serie = [] } = data ?? {}
  const vazio =
    data &&
    !Number(comparativo.receitas.atual) &&
    !Number(comparativo.despesas.atual) &&
    !serie.some((m) => Number(m.receitas) || Number(m.despesas))

  return (
    <Tela
      titulo="Relatórios"
      aria-busy={loading}
      acoes={
        <ReportExportMenu filtro={filtro} params={params} resumo={data} disabled={!data || loading || Boolean(error)} />
      }
    >
      <ReportPeriodFilter filtro={filtro} onChange={setFiltro} loading={loading} />
      {error ? (
        <ErrorState title="Não consegui montar o relatório" message={error} onRetry={recarregar} loading={loading} />
      ) : vazio ? (
        <EmptyState title="Nada anotado nesse período" description="Escolhe outro ou anota o que entrou e saiu." />
      ) : (
        <div className={`rel-corpo${loading && data ? ' rel-corpo--trocando' : ''}`}>
          <ReportDestaque data={data} loading={loading} />
          {data ? (
            <>
              <ReportNumeros metricas={data.metricas} />
              <div className="duas">
                <ReportMaioresGastos gastos={data.maioresGastos} periodo={periodo} />
                <ReportRecursos recursos={data.gastosPorRecurso} />
              </div>
              <div className="duas">
                <ReportCategoryAnalysis
                  categorias={data.categoriasDisponiveis}
                  params={params}
                  anteriorRotulo={periodo?.anterior?.rotulo}
                  mesesDestaque={periodo?.meses}
                />
                <ReportSaldo serie={serie} mesesDestaque={periodo?.meses} />
              </div>
            </>
          ) : (
            <div className="duas">
              <Skeleton variant="card" height={320} />
              <Skeleton variant="card" height={320} />
            </div>
          )}
        </div>
      )}
    </Tela>
  )
}
