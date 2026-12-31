import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { DeleteGoalModal } from '@/components/features/goals/DeleteGoalModal.jsx'
import { GoalCard } from '@/components/features/goals/GoalCard.jsx'
import { GoalContributionModal } from '@/components/features/goals/GoalContributionModal.jsx'
import { GoalFormModal } from '@/components/features/goals/GoalFormModal.jsx'
import { GoalsDestaque } from '@/components/features/goals/GoalsDestaque.jsx'
import { GoalsMovimento } from '@/components/features/goals/GoalsMovimento.jsx'
import { Potes } from '@/components/illustrations/desenhos/Potes.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Pagination } from '@/design-system/components/navigation/Pagination/Pagination.jsx'
import { DateRangePicker } from '@/design-system/components/pickers/DateRangePicker/DateRangePicker.jsx'
import { useAtraso } from '@/hooks/useAtraso.js'
import * as metaService from '@/services/metaService.js'
import { buildApiFiltros, DEFAULT_GOAL_FILTROS, GOAL_TABS } from '@/utils/goalFilters.js'

const ABAS = [
  { value: GOAL_TABS.TODAS, label: 'Todas', conta: 'todas' },
  { value: GOAL_TABS.ATIVAS, label: 'Guardando', conta: 'ativas' },
  { value: GOAL_TABS.PAUSADAS, label: 'Pausadas', conta: 'pausadas' },
  { value: GOAL_TABS.CONCLUIDAS, label: 'Realizadas', conta: 'concluidas' },
]

export default function GoalsPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast
  const listaRequestRef = useRef(0)

  const [tabAtiva, setTab] = useState(GOAL_TABS.TODAS)
  const [filtros, setFiltros] = useState(() => DEFAULT_GOAL_FILTROS())
  const busca = useAtraso(filtros.busca)
  const [ativas, setAtivas] = useState([])
  const [falhou, setFalhou] = useState(false)

  const [resumo, setResumo] = useState(null)
  const [lista, setLista] = useState({ metas: [], total: 0, paginas: 1, pagina: 1 })
  const [loadingResumo, setLoadingResumo] = useState(true)
  const [loadingLista, setLoadingLista] = useState(true)

  const [formOpen, setFormOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [contributionOpen, setContributionOpen] = useState(false)
  const [contributionTarget, setContributionTarget] = useState(null)
  const [contributing, setContributing] = useState(false)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deletingAporteId, setDeletingAporteId] = useState(null)

  const chave = JSON.stringify(buildApiFiltros(tabAtiva, { ...filtros, busca }))
  const apiFiltros = useMemo(() => JSON.parse(chave), [chave])

  // a linha do tempo mostra as ativas mesmo quando a lista está filtrada
  const buscarResumo = useCallback(async (signal) => {
    const [novoResumo, doTempo] = await Promise.all([
      metaService.obterResumo({ signal }),
      metaService.buscarMetas({ status: 'ATIVA', limite: 50 }, { signal }),
    ])
    if (signal?.aborted) return
    setResumo(novoResumo)
    setAtivas(doTempo.metas)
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
    const [listaData] = await Promise.all([metaService.buscarMetas(apiFiltros), buscarResumo()])
    if (requestId === listaRequestRef.current) guardarLista(listaData)
  }, [apiFiltros, buscarResumo, guardarLista])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os totais ao abrir
    buscarResumo(controller.signal)
      .catch((err) => {
        if (!controller.signal.aborted)
          toastRef.current.error(err.response?.data?.message ?? 'Não consegui somar suas metas')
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
    metaService
      .buscarMetas(apiFiltros, { signal: controller.signal })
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
    setFiltros((prev) => ({ ...prev, pagina: 1 }))
  }

  const abrirNova = () => {
    setSelected(null)
    setFormOpen(true)
  }

  const abrirEditar = (meta) => {
    setSelected(meta)
    setFormOpen(true)
  }

  const handleSalvar = async (payload) => {
    setSubmitting(true)
    try {
      if (selected) {
        await metaService.atualizarMeta(selected.id, payload)
        toast.success('Meta salva')
      } else {
        await metaService.criarMeta(payload)
        toast.success('Meta criada')
      }
      setFormOpen(false)
      setSelected(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar meta')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const abrirAporte = (meta) => {
    setContributionTarget(meta)
    setContributionOpen(true)
  }

  const confirmarAporte = async (payload) => {
    if (!contributionTarget) return
    setContributing(true)
    try {
      const result = await metaService.registrarAporte(contributionTarget.id, payload)
      const concluiu = result.meta?.status === 'CONCLUIDA'
      toast.success(concluiu ? 'Você chegou lá! Meta realizada' : 'Guardado')
      setContributionOpen(false)
      setContributionTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao registrar aporte')
      throw err
    } finally {
      setContributing(false)
    }
  }

  const abrirExcluir = (meta) => {
    setDeleteTarget(meta)
    setDeleteOpen(true)
  }

  const handleExcluirAporte = async (aporte) => {
    if (!selected) return
    setDeletingAporteId(aporte.id)
    try {
      const estavaConcluida = selected.status === 'CONCLUIDA'
      const metaAtualizada = await metaService.excluirAporte(selected.id, aporte.id)
      setSelected(metaAtualizada)
      toast.success(
        estavaConcluida && metaAtualizada.status === 'ATIVA'
          ? 'Tirei esse valor e a meta voltou a valer'
          : 'Tirei esse valor'
      )
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao remover aporte')
    } finally {
      setDeletingAporteId(null)
    }
  }

  const confirmarExcluir = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await metaService.excluirMeta(deleteTarget.id)
      toast.success('Meta excluída')
      setDeleteOpen(false)
      setDeleteTarget(null)
      setFormOpen(false)
      setSelected(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir meta')
    } finally {
      setDeleting(false)
    }
  }

  const handlePausar = async (meta) => {
    try {
      await metaService.pausarMeta(meta.id)
      toast.success('Meta pausada')
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao pausar meta')
    }
  }

  const handleRetomar = async (meta) => {
    try {
      await metaService.retomarMeta(meta.id)
      toast.success('Meta de volta')
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao retomar meta')
    }
  }

  const filtrando = Boolean(filtros.busca || filtros.prazoInicio || filtros.prazoFim) || tabAtiva !== GOAL_TABS.TODAS
  const contadores = resumo?.contadores ?? {}
  const ordem = { ATIVA: 0, PAUSADA: 1, CONCLUIDA: 2 }
  const metas = [...lista.metas].sort((a, b) => (ordem[a.status] ?? 0) - (ordem[b.status] ?? 0))
  const abertas = metas.filter((m) => m.status === 'ATIVA')
  const outras = metas.filter((m) => m.status !== 'ATIVA')
  const cartao = (meta) => (
    <GoalCard
      key={meta.id}
      meta={meta}
      onContribution={abrirAporte}
      onEdit={abrirEditar}
      onPause={handlePausar}
      onResume={handleRetomar}
      onDelete={abrirExcluir}
    />
  )

  return (
    <Tela
      titulo="Metas"
      acoes={
        <Button leftIcon={<Plus size={18} />} onClick={abrirNova}>
          Nova meta
        </Button>
      }
    >
      {contadores.todas === 0 ? null : <GoalsDestaque resumo={resumo} ativas={ativas} loading={loadingResumo} />}

      {contadores.todas === 0 && !filtrando ? null : (
        <div className="metas-filtros">
          <Chips
            inline
            aria-label="Quais metas"
            value={tabAtiva}
            onChange={setTabAtiva}
            options={ABAS.map(({ value, label, conta }) => ({
              value,
              label: `${label} ${contadores[conta] ?? ''}`.trim(),
            }))}
          />
          <InputSearch
            aria-label="Buscar meta"
            placeholder="Buscar meta"
            value={filtros.busca}
            onChange={(busca) => setFiltros((prev) => ({ ...prev, busca, pagina: 1 }))}
          />
          <DateRangePicker
            id="metas-prazo"
            startDate={filtros.prazoInicio}
            endDate={filtros.prazoFim}
            onChange={({ start, end }) =>
              setFiltros((prev) => ({ ...prev, prazoInicio: start, prazoFim: end, pagina: 1 }))
            }
          />
        </div>
      )}

      {falhou ? (
        <ErrorState
          title="Não consegui abrir suas metas"
          message="Elas tão guardadas, foi só a busca que falhou."
          onRetry={() => recarregarTudo().catch(() => {})}
        />
      ) : loadingLista && !metas.length ? (
        <div className="cartazes">
          <Skeleton variant="card" height={430} />
          <Skeleton variant="card" height={430} />
          <Skeleton variant="card" height={430} />
        </div>
      ) : !metas.length ? (
        filtrando ? (
          <EmptyState
            title="Nenhuma meta aqui"
            description="Tenta outro filtro ou outra palavra."
            action={{
              label: 'Limpar filtros',
              onClick: () => {
                setTabAtiva(GOAL_TABS.TODAS)
                setFiltros(DEFAULT_GOAL_FILTROS())
              },
            }}
          />
        ) : (
          <EmptyState
            title="O que você quer conquistar?"
            description="Uma viagem, um notebook, uma reserva. Diz o valor e o prazo que eu conto quanto guardar por mês."
            desenho={<Potes />}
            action={{ label: 'Criar meta', onClick: abrirNova, leftIcon: <Plus size={18} /> }}
          />
        )
      ) : (
        <div aria-busy={loadingLista || undefined} className="metas-lista">
          {abertas.length ? <ul className="cartazes">{abertas.map(cartao)}</ul> : null}
          {outras.length ? <ul className="metas-curtas">{outras.map(cartao)}</ul> : null}
          {lista.paginas > 1 ? (
            <Pagination
              page={lista.pagina}
              totalPages={lista.paginas}
              onChange={(pagina) => setFiltros((prev) => ({ ...prev, pagina }))}
            />
          ) : null}
        </div>
      )}

      <GoalsMovimento resumo={resumo} />

      <GoalFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setSelected(null)
        }}
        onSubmit={handleSalvar}
        onDelete={abrirExcluir}
        onDeleteAporte={handleExcluirAporte}
        deletingAporteId={deletingAporteId}
        meta={selected}
        submitting={submitting}
        deleting={deleting}
      />

      <GoalContributionModal
        open={contributionOpen}
        onClose={() => {
          setContributionOpen(false)
          setContributionTarget(null)
        }}
        onSubmit={confirmarAporte}
        meta={contributionTarget}
        submitting={contributing}
      />

      <DeleteGoalModal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={confirmarExcluir}
        meta={deleteTarget}
        loading={deleting}
      />
    </Tela>
  )
}
