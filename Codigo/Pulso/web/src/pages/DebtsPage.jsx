import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { DebtCard } from '@/components/features/debts/DebtCard.jsx'
import { DebtDetailsModal } from '@/components/features/debts/DebtDetailsModal.jsx'
import { DebtFilters } from '@/components/features/debts/DebtFilters.jsx'
import { DebtFormModal } from '@/components/features/debts/DebtFormModal.jsx'
import { DebtPaymentModal } from '@/components/features/debts/DebtPaymentModal.jsx'
import { DebtResumo } from '@/components/features/debts/DebtResumo.jsx'
import { DeleteDebtModal } from '@/components/features/debts/DeleteDebtModal.jsx'
import { ReopenDebtModal } from '@/components/features/debts/ReopenDebtModal.jsx'
import { SettleDebtModal } from '@/components/features/debts/SettleDebtModal.jsx'
import { MaoDinheiro } from '@/components/illustrations/desenhos/MaoDinheiro.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Pagination } from '@/design-system/components/navigation/Pagination/Pagination.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { useAtraso } from '@/hooks/useAtraso.js'
import * as debtService from '@/services/debtService.js'
import { isDividaQuitada } from '@/utils/debtBalanceUtils.js'
import { buildApiFiltros, DEBT_TABS, DEFAULT_DEBT_FILTROS, filtrosDividaSaoPadrao } from '@/utils/debtFilters.js'
import { formatPersonName } from '@/utils/personName.js'

export default function DebtsPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast
  const listaRequestRef = useRef(0)

  const [tabAtiva, setTab] = useState(DEBT_TABS.ABERTAS)
  const [filtros, setFiltros] = useState(() => DEFAULT_DEBT_FILTROS())
  const busca = useAtraso(filtros.busca)
  const [abertas, setAbertas] = useState([])
  const [falhou, setFalhou] = useState(false)

  const [resumo, setResumo] = useState(null)
  const [lista, setLista] = useState({ dividas: [], total: 0, paginas: 1, pagina: 1 })
  const [loadingResumo, setLoadingResumo] = useState(true)
  const [loadingLista, setLoadingLista] = useState(true)

  const [formOpen, setFormOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentTarget, setPaymentTarget] = useState(null)
  const [paying, setPaying] = useState(false)

  const [settleOpen, setSettleOpen] = useState(false)
  const [settleTarget, setSettleTarget] = useState(null)
  const [settling, setSettling] = useState(false)

  const [reopenOpen, setReopenOpen] = useState(false)
  const [reopenTarget, setReopenTarget] = useState(null)
  const [reopening, setReopening] = useState(false)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [deletePaymentOpen, setDeletePaymentOpen] = useState(false)
  const [deletePaymentTarget, setDeletePaymentTarget] = useState(null)
  const [deletingPayment, setDeletingPayment] = useState(false)

  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsTarget, setDetailsTarget] = useState(null)

  const chave = JSON.stringify(buildApiFiltros(tabAtiva, { ...filtros, busca }))
  const apiFiltros = useMemo(() => JSON.parse(chave), [chave])

  const dividasVisiveis = useMemo(() => {
    const dividas = lista.dividas ?? []

    if (tabAtiva === DEBT_TABS.QUITADAS) {
      return dividas.filter((divida) => isDividaQuitada(divida))
    }

    return dividas.filter(
      (divida) => !isDividaQuitada(divida) && (tabAtiva === DEBT_TABS.ABERTAS || divida.direcao === tabAtiva)
    )
  }, [lista.dividas, tabAtiva])

  // os prazos do topo mostram todas as abertas, mesmo com a lista filtrada
  const buscarResumo = useCallback(async (signal) => {
    const [novo, todas] = await Promise.all([
      debtService.obterResumo({ signal }),
      debtService.buscarDividas({ quitada: false, limite: 50 }, { signal }),
    ])
    if (signal?.aborted) return
    setResumo(novo)
    setAbertas(todas.dividas)
  }, [])

  // apagou o último da última página: volta para a que ainda existe, em vez de parecer que não há nada
  const guardarLista = useCallback((data) => {
    setLista(data)
    setFalhou(false)
    const ultima = Math.max(1, data.paginas ?? 1)
    setFiltros((prev) => (prev.pagina > ultima ? { ...prev, pagina: ultima } : prev))
  }, [])

  const recarregarTudo = useCallback(async () => {
    const requestId = ++listaRequestRef.current
    const [listaData] = await Promise.all([debtService.buscarDividas(apiFiltros), buscarResumo()])
    if (requestId !== listaRequestRef.current) return
    guardarLista(listaData)
    setDetailsTarget((current) => {
      if (!current) return null
      const atualizada = listaData.dividas.find((item) => item.id === current.id)
      if (!atualizada) setDetailsOpen(false)
      return atualizada ?? null
    })
  }, [apiFiltros, buscarResumo, guardarLista])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os totais ao abrir
    buscarResumo(controller.signal)
      .catch((err) => {
        if (!controller.signal.aborted)
          toastRef.current.error(err.response?.data?.message ?? 'Não consegui somar suas dívidas')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingResumo(false)
      })
    return () => controller.abort()
  }, [buscarResumo])

  useEffect(() => {
    const controller = new AbortController()
    const requestId = ++listaRequestRef.current
    const atual = () => !controller.signal.aborted && requestId === listaRequestRef.current
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca a lista do filtro escolhido
    setLoadingLista(true)
    debtService
      .buscarDividas(apiFiltros, { signal: controller.signal })
      .then((data) => {
        if (!atual()) return
        guardarLista(data)
      })
      .catch(() => {
        if (atual()) setFalhou(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingLista(false)
      })
    return () => controller.abort()
  }, [apiFiltros, guardarLista])

  const setTabAtiva = (tab) => {
    setTab(tab)
    setFiltros((prev) => ({ ...prev, pagina: 1, status: tab === DEBT_TABS.QUITADAS ? '' : prev.status }))
  }

  const abrirNovo = () => {
    setSelected(null)
    setFormOpen(true)
  }

  const abrirEditar = (divida) => {
    setSelected(divida)
    setFormOpen(true)
  }

  const handleSalvar = async (payload) => {
    setSubmitting(true)
    try {
      if (selected) {
        await debtService.atualizarDivida(selected.id, payload)
        toast.success('Empréstimo salvo')
      } else {
        await debtService.criarDivida(payload)
        toast.success('Anotado')
      }
      setFormOpen(false)
      setSelected(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar empréstimo')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const abrirPagamento = (divida) => {
    setPaymentTarget(divida)
    setPaymentOpen(true)
  }

  const confirmarPagamento = async (payload) => {
    if (!paymentTarget) return
    setPaying(true)
    try {
      const result = await debtService.registrarPagamento(paymentTarget.id, payload)
      const quitou = result.divida?.quitada
      toast.success(quitou ? 'Anotado, e a dívida tá quitada' : 'Pagamento anotado')
      setPaymentOpen(false)
      setPaymentTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao registrar pagamento')
      throw err
    } finally {
      setPaying(false)
    }
  }

  const abrirQuitar = (divida) => {
    setSettleTarget(divida)
    setSettleOpen(true)
  }

  const confirmarQuitar = async () => {
    if (!settleTarget) return
    setSettling(true)
    try {
      await debtService.quitarDivida(settleTarget.id)
      toast.success('Dívida quitada')
      setSettleOpen(false)
      setSettleTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao quitar dívida')
    } finally {
      setSettling(false)
    }
  }

  const abrirReabrir = (divida) => {
    setReopenTarget(divida)
    setReopenOpen(true)
  }

  const confirmarReabrir = async () => {
    if (!reopenTarget) return
    setReopening(true)
    try {
      await debtService.reabrirDivida(reopenTarget.id)
      toast.success('Dívida reaberta')
      setReopenOpen(false)
      setReopenTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao reabrir dívida')
    } finally {
      setReopening(false)
    }
  }

  const abrirExcluir = (divida) => {
    setDeleteTarget(divida)
    setDeleteOpen(true)
  }

  const confirmarExcluir = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await debtService.excluirDivida(deleteTarget.id)
      toast.success('Dívida excluída')
      setDeleteOpen(false)
      setDeleteTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir dívida')
    } finally {
      setDeleting(false)
    }
  }

  const abrirDetalhes = (divida) => {
    setDetailsTarget(divida)
    setDetailsOpen(true)
  }

  const abrirExcluirPagamento = (divida, pagamento) => {
    setDeletePaymentTarget({ divida, pagamento })
    setDeletePaymentOpen(true)
  }

  const confirmarExcluirPagamento = async () => {
    if (!deletePaymentTarget) return
    setDeletingPayment(true)
    try {
      await debtService.excluirPagamento(deletePaymentTarget.divida.id, deletePaymentTarget.pagamento.id)
      toast.success('Tirei o pagamento')
      setDeletePaymentOpen(false)
      setDeletePaymentTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao remover pagamento')
    } finally {
      setDeletingPayment(false)
    }
  }

  const { meDevem = 0, euDevo = 0, quitadas = 0 } = resumo?.contadores ?? {}
  const nunca = resumo && !meDevem && !euDevo && !quitadas
  const conhecidos = [...new Set(abertas.map((d) => formatPersonName(d.nomePessoa)))]

  return (
    <Tela
      titulo="Dívidas"
      acoes={
        <Button leftIcon={<Plus size={18} />} onClick={abrirNovo}>
          Novo empréstimo
        </Button>
      }
    >
      {nunca ? (
        <EmptyState
          title="Emprestou ou pegou emprestado?"
          description="Anota aqui quem deve, quanto e pra quando. Eu te lembro."
          desenho={<MaoDinheiro />}
          action={{ label: 'Anotar empréstimo', onClick: abrirNovo, leftIcon: <Plus size={18} /> }}
        />
      ) : (
        <>
          <DebtResumo resumo={resumo} abertas={abertas} loading={loadingResumo} />
          <div className="dividas-filtros">
            <Chips
              inline
              aria-label="Quais dívidas"
              value={tabAtiva}
              onChange={setTabAtiva}
              options={[
                { value: DEBT_TABS.ABERTAS, label: `Em aberto ${meDevem + euDevo}` },
                { value: DEBT_TABS.ME_DEVEM, label: `Te devem ${meDevem}` },
                { value: DEBT_TABS.EU_DEVO, label: `Você deve ${euDevo}` },
                { value: DEBT_TABS.QUITADAS, label: `Quitadas ${quitadas}` },
              ]}
            />
            <DebtFilters filtros={filtros} tabAtiva={tabAtiva} onChange={setFiltros} />
          </div>
          {falhou ? (
            <ErrorState
              title="Não consegui abrir as dívidas"
              message="Elas tão guardadas, foi só a busca que falhou."
              onRetry={() => recarregarTudo().catch(() => {})}
            />
          ) : loadingLista && !dividasVisiveis.length ? (
            <div className="cartazes">
              <Skeleton variant="card" height={270} />
              <Skeleton variant="card" height={270} />
              <Skeleton variant="card" height={270} />
            </div>
          ) : dividasVisiveis.length ? (
            <ul
              className={tabAtiva === DEBT_TABS.QUITADAS ? 'dividas-quitadas' : 'cartazes'}
              aria-busy={loadingLista || undefined}
            >
              {dividasVisiveis.map((divida) => (
                <DebtCard
                  key={divida.id}
                  divida={divida}
                  onView={abrirDetalhes}
                  onEdit={abrirEditar}
                  onSettle={abrirQuitar}
                  onDelete={abrirExcluir}
                  onPayment={abrirPagamento}
                  onReopen={abrirReabrir}
                />
              ))}
            </ul>
          ) : (
            <p className="vazio-curto">
              {filtrosDividaSaoPadrao(filtros) ? 'Nada por aqui.' : 'Nenhuma dívida com esses filtros.'}
            </p>
          )}
          {lista.paginas > 1 ? (
            <Pagination
              page={lista.pagina}
              totalPages={lista.paginas}
              onChange={(pagina) => setFiltros((prev) => ({ ...prev, pagina }))}
            />
          ) : null}
        </>
      )}

      <DebtFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setSelected(null)
        }}
        onSubmit={handleSalvar}
        submitting={submitting}
        divida={selected}
        conhecidos={conhecidos}
      />

      <DebtPaymentModal
        open={paymentOpen}
        onClose={() => {
          setPaymentOpen(false)
          setPaymentTarget(null)
        }}
        onSubmit={confirmarPagamento}
        submitting={paying}
        divida={paymentTarget}
      />

      <SettleDebtModal
        open={settleOpen}
        onClose={() => {
          setSettleOpen(false)
          setSettleTarget(null)
        }}
        onConfirm={confirmarQuitar}
        divida={settleTarget}
        loading={settling}
      />

      <ReopenDebtModal
        open={reopenOpen}
        onClose={() => {
          setReopenOpen(false)
          setReopenTarget(null)
        }}
        onConfirm={confirmarReabrir}
        divida={reopenTarget}
        loading={reopening}
      />

      <DeleteDebtModal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={confirmarExcluir}
        divida={deleteTarget}
        loading={deleting}
      />

      <DebtDetailsModal
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false)
          setDetailsTarget(null)
        }}
        divida={detailsTarget}
        onDeletePayment={abrirExcluirPagamento}
        deletingPaymentId={deletingPayment ? deletePaymentTarget?.pagamento?.id : null}
      />

      <ConfirmModal
        isOpen={deletePaymentOpen}
        onClose={() => {
          setDeletePaymentOpen(false)
          setDeletePaymentTarget(null)
        }}
        onConfirm={confirmarExcluirPagamento}
        title="Tirar pagamento?"
        message={
          deletePaymentTarget
            ? `Os ${formatCurrency(deletePaymentTarget.pagamento.valor)} voltam a faltar na dívida.`
            : ''
        }
        confirmLabel="Tirar"
        cancelLabel="Cancelar"
        tone="danger"
        loading={deletingPayment}
      />
    </Tela>
  )
}
