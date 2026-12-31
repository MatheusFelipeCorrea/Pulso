import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, Plus } from 'lucide-react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { DeleteExpenseSplitModal } from '@/components/features/expense-split/DeleteExpenseSplitModal.jsx'
import { ExpenseSplitCard, quemPagou } from '@/components/features/expense-split/ExpenseSplitCard.jsx'
import { ExpenseSplitDetailsModal } from '@/components/features/expense-split/ExpenseSplitDetailsModal.jsx'
import { ExpenseSplitFormModal } from '@/components/features/expense-split/ExpenseSplitFormModal.jsx'
import { ExpenseSplitReminderModal } from '@/components/features/expense-split/ExpenseSplitReminderModal.jsx'
import { ExpenseSplitResumo } from '@/components/features/expense-split/ExpenseSplitResumo.jsx'
import { UndoExpenseSplitPaymentModal } from '@/components/features/expense-split/UndoExpenseSplitPaymentModal.jsx'
import { Pessoas } from '@/components/illustrations/desenhos/Pessoas.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Pagination } from '@/design-system/components/navigation/Pagination/Pagination.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import * as expenseSplitService from '@/services/expenseSplitService.js'
import { getParticipantesVisiveis, pessoasConhecidas } from '@/utils/expenseSplitUtils.js'

export default function ExpenseSplitPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [resumo, setResumo] = useState(null)
  const [loadingResumo, setLoadingResumo] = useState(true)

  const [ativas, setAtivas] = useState([])
  const [loadingAtivas, setLoadingAtivas] = useState(true)

  const [historico, setHistorico] = useState({ divisoes: [], total: 0, paginas: 1, pagina: 1 })
  const [loadingHistorico, setLoadingHistorico] = useState(true)
  const [aba, setAba] = useState('abertas')
  const [falhou, setFalhou] = useState(false)
  const [falhouHistorico, setFalhouHistorico] = useState(false)
  // sem nenhuma acertada os botões somem, e a pessoa ficaria presa na parte vazia
  const abaAtual = historico.total ? aba : 'abertas'
  const [marcandoId, setMarcandoId] = useState(null)
  const [paginaHistorico, setPaginaHistorico] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsTarget, setDetailsTarget] = useState(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [lembreteOpen, setLembreteOpen] = useState(false)
  const [lembreteTarget, setLembreteTarget] = useState(null)
  const [criandoLembrete, setCriandoLembrete] = useState(false)

  const [desfazerTarget, setDesfazerTarget] = useState(null)
  const [desfazendo, setDesfazendo] = useState(false)

  const carregarResumo = useCallback(async (signal) => {
    setLoadingResumo(true)
    try {
      const data = await expenseSplitService.obterResumo({ signal })
      setResumo(data)
    } catch (err) {
      if (signal?.aborted) return
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao carregar resumo')
    } finally {
      if (!signal?.aborted) setLoadingResumo(false)
    }
  }, [])

  const carregarAtivas = useCallback(async (signal) => {
    setLoadingAtivas(true)
    try {
      const data = await expenseSplitService.listarAtivas({ signal })
      setAtivas(data)
      setFalhou(false)
    } catch {
      if (signal?.aborted) return
      setFalhou(true)
    } finally {
      if (!signal?.aborted) setLoadingAtivas(false)
    }
  }, [])

  const carregarHistorico = useCallback(
    async (signal) => {
      setLoadingHistorico(true)
      try {
        const data = await expenseSplitService.listarHistorico({ pagina: paginaHistorico }, { signal })
        setHistorico(data)
        setFalhouHistorico(false)
        // desfazer o último da última página: volta para a que ainda existe
        if (paginaHistorico > Math.max(1, data.paginas)) setPaginaHistorico(Math.max(1, data.paginas))
      } catch {
        if (signal?.aborted) return
        setFalhouHistorico(true)
        toastRef.current.error('Não consegui buscar as divisões acertadas')
      } finally {
        if (!signal?.aborted) setLoadingHistorico(false)
      }
    },
    [paginaHistorico]
  )

  const recarregarTudo = useCallback(async () => {
    await Promise.all([carregarResumo(), carregarAtivas(), carregarHistorico()])
  }, [carregarResumo, carregarAtivas, carregarHistorico])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregarResumo(controller.signal)
    return () => controller.abort()
  }, [carregarResumo])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregarAtivas(controller.signal)
    return () => controller.abort()
  }, [carregarAtivas])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregarHistorico(controller.signal)
    return () => controller.abort()
  }, [carregarHistorico])

  const abrirNovo = () => {
    setSelected(null)
    setFormOpen(true)
  }

  const abrirEditar = (divisao) => {
    setSelected(divisao)
    setFormOpen(true)
  }

  const handleSalvar = async (payload) => {
    setSubmitting(true)
    try {
      if (selected) {
        await expenseSplitService.atualizarDivisao(selected.id, payload)
        toast.success('Divisão salva')
      } else {
        await expenseSplitService.criarDivisao(payload)
        toast.success('Conta rachada')
      }
      setFormOpen(false)
      setSelected(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar divisão')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const abrirDetalhes = (divisao) => {
    setDetailsTarget(divisao)
    setDetailsOpen(true)
  }

  const abrirExcluir = (divisao) => {
    setDeleteTarget(divisao)
    setDeleteOpen(true)
  }

  const confirmarExcluir = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await expenseSplitService.excluirDivisao(deleteTarget.id)
      toast.success('Divisão excluída')
      setDeleteOpen(false)
      setDeleteTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir divisão')
    } finally {
      setDeleting(false)
    }
  }

  const handleMarcarPago = async (divisao, participante) => {
    if (marcandoId) return
    setMarcandoId(participante.id)
    try {
      await expenseSplitService.marcarParticipantePago(divisao.id, participante.id)
      toast.success(`Anotei que ${participante.nome === 'Você' ? 'você pagou' : `${participante.nome} pagou`}`)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui marcar o pagamento')
    } finally {
      setMarcandoId(null)
    }
  }

  const abrirDesfazerPagamento = (divisao, participante) => {
    setDesfazerTarget({ divisao, participante })
  }

  const confirmarDesfazerPagamento = async () => {
    if (!desfazerTarget) return
    const { divisao, participante } = desfazerTarget
    setDesfazendo(true)
    try {
      const atualizada = await expenseSplitService.desmarcarParticipantePago(divisao.id, participante.id)
      toast.success(`${participante.nome} voltou a dever`)
      setDesfazerTarget(null)
      if (atualizada?.id) setDetailsTarget(atualizada)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao desfazer pagamento')
    } finally {
      setDesfazendo(false)
    }
  }

  const abrirLembrete = (divisao) => {
    setLembreteTarget(divisao)
    setLembreteOpen(true)
  }

  const confirmarLembrete = async (payload) => {
    if (!lembreteTarget) return
    setCriandoLembrete(true)
    try {
      await expenseSplitService.criarLembreteCobranca(lembreteTarget.id, payload)
      toast.success('Lembrete no Calendário')
      setLembreteOpen(false)
      setLembreteTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao criar lembrete')
      throw err
    } finally {
      setCriandoLembrete(false)
    }
  }

  const vendo = abaAtual === 'acertadas' ? historico.divisoes : ativas
  const conhecidos = useMemo(() => pessoasConhecidas([...ativas, ...historico.divisoes]), [ativas, historico.divisoes])

  return (
    <Tela
      titulo="Dividir despesas"
      acoes={
        <Button leftIcon={<Plus size={18} />} onClick={abrirNovo}>
          Rachar conta
        </Button>
      }
    >
      {falhou || (falhouHistorico && !ativas.length && !historico.total) ? (
        <ErrorState
          title="Não consegui abrir suas divisões"
          message="Elas tão guardadas, foi só a busca que falhou."
          onRetry={recarregarTudo}
          loading={loadingAtivas || loadingHistorico}
        />
      ) : !loadingAtivas && !loadingHistorico && !ativas.length && !historico.total ? (
        <EmptyState
          title="Racha a primeira conta"
          description="Pizza, uber, presente. Diz quanto deu e quem tava junto que eu faço a conta."
          desenho={<Pessoas />}
          action={{ label: 'Rachar conta', onClick: abrirNovo, leftIcon: <Plus size={18} /> }}
        />
      ) : (
        <>
          <ExpenseSplitResumo
            resumo={resumo}
            ativas={ativas}
            loading={loadingResumo}
            onRetry={() => carregarResumo()}
          />
          {historico.total ? (
            <Chips
              aria-label="Quais divisões"
              value={abaAtual}
              onChange={setAba}
              options={[
                { value: 'abertas', label: `Em aberto ${ativas.length}` },
                { value: 'acertadas', label: `Acertadas ${historico.total}` },
              ]}
            />
          ) : null}
          {(abaAtual === 'acertadas' ? loadingHistorico : loadingAtivas) && !vendo.length ? (
            <div className="cartazes">
              <Skeleton variant="card" height={300} />
              <Skeleton variant="card" height={300} />
              <Skeleton variant="card" height={300} />
            </div>
          ) : abaAtual === 'acertadas' ? (
            <section className="ds-card quadro" aria-label="Acertadas" aria-busy={loadingHistorico || undefined}>
              <ul>
                {historico.divisoes.map((d) => (
                  <li key={d.id}>
                    <Linha
                      onClick={() => abrirDetalhes(d)}
                      icone={<Tile cor={d.cor ?? 'roxo'}>{resolveBadgeIcon(d.icone ?? 'Receipt', { size: 19 })}</Tile>}
                      nome={d.titulo}
                      apoio={quemPagou(d)}
                      valor={formatCurrency(d.valorTotal)}
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                      <span className="sr-only">Ver detalhes</span>
                    </Linha>
                  </li>
                ))}
              </ul>
              {historico.paginas > 1 ? (
                <Pagination page={historico.pagina} totalPages={historico.paginas} onChange={setPaginaHistorico} />
              ) : null}
            </section>
          ) : ativas.length ? (
            <ul className="rachas">
              {ativas.map((divisao) => (
                <ExpenseSplitCard
                  key={divisao.id}
                  divisao={divisao}
                  marcandoId={marcandoId}
                  onView={abrirDetalhes}
                  onEdit={abrirEditar}
                  onDelete={abrirExcluir}
                  onMarcarPago={handleMarcarPago}
                  onCriarLembrete={abrirLembrete}
                />
              ))}
            </ul>
          ) : (
            <p className="vazio-curto">Nada em aberto. Ninguém deve nada pra ninguém.</p>
          )}
        </>
      )}

      <ExpenseSplitFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setSelected(null)
        }}
        onSubmit={handleSalvar}
        submitting={submitting}
        divisao={selected}
        conhecidos={conhecidos}
      />

      <ExpenseSplitDetailsModal
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false)
          setDetailsTarget(null)
        }}
        divisao={detailsTarget}
        onDesfazerPagamento={abrirDesfazerPagamento}
      />

      <UndoExpenseSplitPaymentModal
        open={Boolean(desfazerTarget)}
        onClose={() => setDesfazerTarget(null)}
        onConfirm={confirmarDesfazerPagamento}
        divisao={desfazerTarget?.divisao}
        participante={desfazerTarget?.participante}
        loading={desfazendo}
      />

      <DeleteExpenseSplitModal
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={confirmarExcluir}
        divisao={deleteTarget}
        loading={deleting}
      />

      <ExpenseSplitReminderModal
        open={lembreteOpen}
        onClose={() => {
          setLembreteOpen(false)
          setLembreteTarget(null)
        }}
        onSubmit={confirmarLembrete}
        submitting={criandoLembrete}
        divisao={lembreteTarget}
        participantesPendentes={
          lembreteTarget
            ? getParticipantesVisiveis(lembreteTarget).filter((p) => p.status === 'PENDENTE' && !p.ehOrganizador)
            : []
        }
      />
    </Tela>
  )
}
