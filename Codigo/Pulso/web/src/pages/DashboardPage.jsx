import { useCallback, useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { Upload, Zap } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { DashboardDestaque } from '@/components/features/dashboard/DashboardDestaque.jsx'
import { DashboardCarteira } from '@/components/features/dashboard/DashboardCarteira.jsx'
import { DashboardCategoryDonut } from '@/components/features/dashboard/DashboardCategoryDonut.jsx'
import { DashboardRecentTransactions } from '@/components/features/dashboard/DashboardRecentTransactions.jsx'
import { DashboardFinancialHealth } from '@/components/features/dashboard/DashboardFinancialHealth.jsx'
import { DashboardActiveGoals } from '@/components/features/dashboard/DashboardActiveGoals.jsx'
import { DashboardBudgetAlerts } from '@/components/features/dashboard/DashboardBudgetAlerts.jsx'
import { ImportStatementModal } from '@/components/features/dashboard/ImportStatementModal.jsx'
import { QuickAddModal } from '@/components/features/chatbot/QuickAddModal.jsx'
import { EVENTO_DADOS_ATUALIZADOS } from '@/utils/chatbotUtils.js'
import { useAppSelector } from '@/store/hooks'
import { getUserDisplayName } from '@/utils/userDisplayName.js'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import * as dashboardService from '@/services/dashboardService.js'

const currentPeriodo = () => format(new Date(), 'yyyy-MM')

export default function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user)
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [periodo, setPeriodo] = useState(currentPeriodo)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [falhou, setFalhou] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)

  const carregar = useCallback(
    async (signal) => {
      setLoading(true)
      try {
        const payload = await dashboardService.obterDashboard({ mes: periodo }, { signal })
        setData({ ...payload, mesDaTela: periodo })
        setFalhou(false)
      } catch (err) {
        if (signal?.aborted) return
        setFalhou(true)
        // o mês anterior não pode ficar na tela com o nome deste
        setData((atual) => (atual?.mesDaTela === periodo ? atual : null))
        toastRef.current.error(err.response?.data?.message ?? 'Não consegui abrir seu resumo')
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [periodo]
  )

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregar(controller.signal)
    return () => controller.abort()
  }, [carregar])

  // O assistente flutuante avisa quando grava ou desfaz lançamentos.
  useEffect(() => {
    const recarregar = () => carregar()
    window.addEventListener(EVENTO_DADOS_ATUALIZADOS, recarregar)
    return () => window.removeEventListener(EVENTO_DADOS_ATUALIZADOS, recarregar)
  }, [carregar])

  const firstName = getUserDisplayName(user?.nome).split(' ')[0]

  const acoes = (
    <>
      <Button variant="outline" leftIcon={<Upload size={18} />} onClick={() => setImportOpen(true)}>
        Importar extrato
      </Button>
      <Button leftIcon={<Zap size={18} />} onClick={() => setQuickAddOpen(true)}>
        Lançamento rápido
      </Button>
    </>
  )

  return (
    <Tela titulo={`Oi, ${firstName}`} humor="feliz" acoes={acoes}>
      {falhou && !data ? (
        <ErrorState
          title="Não consegui abrir seu resumo"
          message="Foi do nosso lado, seus dados tão seguros."
          onRetry={() => carregar()}
          loading={loading}
        />
      ) : (
        <>
          <div className="duas duas--larga">
            <DashboardDestaque
              saldoTotal={data?.saldoTotal}
              fluxo={data?.receitasDespesas}
              periodo={periodo}
              onChangePeriodo={setPeriodo}
              loading={loading}
            />
            <DashboardCarteira
              recursos={data?.recursos}
              poupanca={data?.saldoTotal?.guardadoPoupanca}
              loading={loading}
            />
          </div>

          <DashboardBudgetAlerts alertas={data?.alertasOrcamento ?? []} periodo={periodo} />

          <div className="duas">
            <DashboardCategoryDonut categorias={data?.gastosPorCategoria ?? []} loading={loading} />
            <DashboardRecentTransactions transacoes={data?.ultimasTransacoes ?? []} loading={loading} />
          </div>

          <div className="duas">
            <DashboardFinancialHealth saude={data?.saudeFinanceira} loading={loading} />
            <DashboardActiveGoals metas={data?.metasAtivas ?? []} loading={loading} />
          </div>
        </>
      )}

      <QuickAddModal isOpen={quickAddOpen} onClose={() => setQuickAddOpen(false)} onMudouDados={() => carregar()} />

      <ImportStatementModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={() => carregar()} />
    </Tela>
  )
}
