import { useCallback, useEffect, useRef, useState } from 'react'
import { Plus, TriangleAlert } from 'lucide-react'
import { montarFila } from '@/components/features/purchase-planning/fila.js'
import { LinkGoalModal } from '@/components/features/purchase-planning/LinkGoalModal.jsx'
import { PurchaseFila } from '@/components/features/purchase-planning/PurchaseFila.jsx'
import { PurchaseHistoryModal } from '@/components/features/purchase-planning/PurchaseHistoryModal.jsx'
import { PurchaseItemCard } from '@/components/features/purchase-planning/PurchaseItemCard.jsx'
import { PurchaseItemFormModal } from '@/components/features/purchase-planning/PurchaseItemFormModal.jsx'
import { PurchaseQuadros } from '@/components/features/purchase-planning/PurchaseQuadros.jsx'
import { CompraFeita } from '@/components/illustrations/desenhos/CompraFeita.jsx'
import { Sacola } from '@/components/illustrations/desenhos/Sacola.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import * as purchasePlanningService from '@/services/purchasePlanningService.js'
import { formatPercent } from '@/utils/formatPercent.js'
import { shouldShowImpactAlert } from '@/utils/purchasePlanningUtils.js'

export default function PurchasePlanningPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [painel, setPainel] = useState({ resumo: null, itens: [], comprados: [] })
  const [loading, setLoading] = useState(true)
  const [falhou, setFalhou] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [linkOpen, setLinkOpen] = useState(false)
  const [linkTarget, setLinkTarget] = useState(null)
  const [linking, setLinking] = useState(false)
  const [unlinkingId, setUnlinkingId] = useState(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [buyOpen, setBuyOpen] = useState(false)
  const [buyTarget, setBuyTarget] = useState(null)
  const [buyingId, setBuyingId] = useState(null)
  const [registrarDespesa, setRegistrarDespesa] = useState(true)

  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyTarget, setHistoryTarget] = useState(null)

  const carregarPainel = useCallback(async (signal) => {
    setLoading(true)
    try {
      const data = await purchasePlanningService.listarPainel({ signal })
      if (signal?.aborted) return
      setPainel(data)
      setFalhou(false)
    } catch (err) {
      if (signal?.aborted) return
      setFalhou(true)
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao carregar planejamento')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregarPainel(controller.signal)
    return () => controller.abort()
  }, [carregarPainel])

  const recarregar = useCallback(async () => {
    const data = await purchasePlanningService.listarPainel()
    setPainel(data)
  }, [])

  const abrirNovo = () => {
    setSelected(null)
    setFormOpen(true)
  }

  const abrirEditar = (item) => {
    setSelected(item)
    setFormOpen(true)
  }

  const handleSalvar = async (payload, imageFile) => {
    setSubmitting(true)
    try {
      let saved
      if (selected) {
        saved = await purchasePlanningService.editarItem(selected.id, payload)
        toast.success('Desejo salvo')
      } else {
        saved = await purchasePlanningService.criarItem(payload)
        toast.success('Tá na lista')
      }

      if (imageFile && saved?.id) {
        // o desejo já tá salvo: se só a foto falhar, a janela fecha para tentar de novo não criar outro
        try {
          await purchasePlanningService.enviarImagemItem(saved.id, imageFile)
        } catch {
          toast.warning('Salvei o desejo, mas a foto não foi. Tenta pôr de novo editando.')
        }
      }

      setFormOpen(false)
      setSelected(null)
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar item')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const abrirVincular = (item) => {
    setLinkTarget(item)
    setLinkOpen(true)
  }

  const confirmarVincular = async (payload) => {
    if (!linkTarget) return
    setLinking(true)
    try {
      await purchasePlanningService.vincularMeta(linkTarget.id, payload)
      toast.success('Meta ligada')
      setLinkOpen(false)
      setLinkTarget(null)
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao vincular meta')
      throw err
    } finally {
      setLinking(false)
    }
  }

  const handleDesvincular = async (item) => {
    setUnlinkingId(item.id)
    try {
      await purchasePlanningService.desvincularMeta(item.id)
      toast.success('Soltei a meta')
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao desvincular meta')
    } finally {
      setUnlinkingId(null)
    }
  }

  const abrirExcluir = (item) => {
    setDeleteTarget(item)
    setDeleteOpen(true)
  }

  const confirmarExcluir = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await purchasePlanningService.excluirItem(deleteTarget.id)
      toast.success('Tirei da lista')
      setDeleteOpen(false)
      setDeleteTarget(null)
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir item')
    } finally {
      setDeleting(false)
    }
  }

  const abrirComprar = (item) => {
    setBuyTarget(item)
    setRegistrarDespesa(true)
    setBuyOpen(true)
  }

  const confirmarComprar = async () => {
    if (!buyTarget) return
    setBuyingId(buyTarget.id)
    try {
      await purchasePlanningService.marcarComprado(buyTarget.id, {
        registrarTransacao: registrarDespesa,
      })
      toast.success(registrarDespesa ? 'Boa compra! Já anotei a despesa' : 'Boa compra!')
      setBuyOpen(false)
      setBuyTarget(null)
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao registrar compra')
    } finally {
      setBuyingId(null)
    }
  }

  const fecharCompra = () => {
    if (buyingId) return
    setBuyOpen(false)
    setBuyTarget(null)
  }

  const abrirHistorico = (item) => {
    setHistoryTarget(item)
    setHistoryOpen(true)
  }

  const resumo = painel.resumo
  const itens = painel.itens ?? []
  const fila = montarFila(itens, Number(resumo?.sobraMensal ?? 0))
  // alerta só acima de 30% somando todas as parcelas (PULSO-TASK-206)
  const pesado = shouldShowImpactAlert(resumo?.totalImpactoRenda ?? resumo?.mediaImpactoRenda ?? 0)

  return (
    <Tela
      titulo="Planejar compra"
      acoes={
        <Button leftIcon={<Plus size={18} />} onClick={abrirNovo}>
          Quero comprar
        </Button>
      }
    >
      {falhou ? (
        <ErrorState
          title="Não consegui abrir sua lista"
          message="Ela tá guardada, foi só a busca que falhou."
          onRetry={() => carregarPainel()}
          loading={loading}
        />
      ) : !loading && !itens.length ? (
        <EmptyState
          title="Tá de olho em alguma coisa?"
          description="Anota aqui. Eu te digo em que mês cabe e quanto pesa se parcelar."
          desenho={<Sacola />}
          action={{ label: 'Pôr na lista', onClick: abrirNovo, leftIcon: <Plus size={18} /> }}
        />
      ) : (
        <>
          <PurchaseFila resumo={resumo} fila={fila} loading={loading} />
          {pesado ? (
            <section className="faixa faixa--alerta" role="status">
              <TriangleAlert size={24} aria-hidden="true" />
              <div className="faixa__texto">
                <strong>Parcelar tudo pesa demais</strong>
                <p>
                  As parcelas dos seus desejos somam{' '}
                  {formatPercent(resumo.totalImpactoRenda ?? resumo.mediaImpactoRenda)} da renda. Escolhe um de cada
                  vez.
                </p>
              </div>
            </section>
          ) : null}
          {resumo ? (
            <ul className="cartazes">
              {fila.map((naFila) => (
                <PurchaseItemCard
                  key={naFila.item.id}
                  item={naFila.item}
                  naFila={naFila}
                  sobraMensal={resumo.sobraMensal ?? 0}
                  buying={buyingId === naFila.item.id}
                  unlinking={unlinkingId === naFila.item.id}
                  onLinkGoal={abrirVincular}
                  onUnlinkGoal={handleDesvincular}
                  onBuy={abrirComprar}
                  onEdit={abrirEditar}
                  onDelete={abrirExcluir}
                />
              ))}
            </ul>
          ) : (
            <div className="cartazes">
              <Skeleton variant="card" height={420} />
              <Skeleton variant="card" height={420} />
              <Skeleton variant="card" height={420} />
            </div>
          )}
        </>
      )}

      {resumo ? <PurchaseQuadros comprados={painel.comprados} resumo={resumo} onAbrir={abrirHistorico} /> : null}

      <PurchaseItemFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setSelected(null)
        }}
        onSubmit={handleSalvar}
        item={selected}
        submitting={submitting}
        rendaMensal={resumo?.rendaMensal}
      />

      <LinkGoalModal
        open={linkOpen}
        onClose={() => {
          setLinkOpen(false)
          setLinkTarget(null)
        }}
        onSubmit={confirmarVincular}
        item={linkTarget}
        submitting={linking}
      />

      <ConfirmModal
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={confirmarExcluir}
        title="Tirar da lista?"
        message={
          deleteTarget ? `Remover "${deleteTarget.nome}" (${formatCurrency(deleteTarget.valorEstimado)}) da lista?` : ''
        }
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        tone="danger"
        loading={deleting}
      />

      {/* registrar a despesa é escolha da pessoa, ligada por padrão (PULSO-TASK-207) */}
      <Modal
        isOpen={buyOpen}
        onClose={fecharCompra}
        size="sm"
        capa={{
          titulo: 'Registrar compra?',
          texto: buyTarget ? `${buyTarget.nome}, ${formatCurrency(Number(buyTarget.valorEstimado))}` : undefined,
          cor: 'verde',
          desenho: <CompraFeita />,
        }}
      >
        <CorpoDaJanela
          rodape={
            <>
              <Button variant="outline" disabled={Boolean(buyingId)} onClick={fecharCompra}>
                Cancelar
              </Button>
              <Button loading={Boolean(buyingId)} onClick={confirmarComprar}>
                Comprei!
              </Button>
            </>
          }
        >
          <Toggle
            checked={registrarDespesa}
            onChange={setRegistrarDespesa}
            label="Anotar como despesa"
            description="Entra em Transações, na categoria Compras."
          />
        </CorpoDaJanela>
      </Modal>

      <PurchaseHistoryModal
        open={historyOpen}
        onClose={() => {
          setHistoryOpen(false)
          setHistoryTarget(null)
        }}
        item={historyTarget}
      />
    </Tela>
  )
}
