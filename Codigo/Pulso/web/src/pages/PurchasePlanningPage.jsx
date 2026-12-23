import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, Plus, ShoppingCart, X } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { PurchasePlanningAlert } from '@/components/features/purchase-planning/PurchasePlanningAlert.jsx'
import { PurchasePlanningSidebar } from '@/components/features/purchase-planning/PurchasePlanningSidebar.jsx'
import { PurchaseItemCard } from '@/components/features/purchase-planning/PurchaseItemCard.jsx'
import { PurchaseItemFormModal } from '@/components/features/purchase-planning/PurchaseItemFormModal.jsx'
import { LinkGoalModal } from '@/components/features/purchase-planning/LinkGoalModal.jsx'
import { PurchaseRecentTable } from '@/components/features/purchase-planning/PurchaseRecentTable.jsx'
import { PurchaseHistoryModal } from '@/components/features/purchase-planning/PurchaseHistoryModal.jsx'
import { shouldShowImpactAlert } from '@/utils/purchasePlanningUtils.js'
import * as purchasePlanningService from '@/services/purchasePlanningService.js'

export default function PurchasePlanningPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [painel, setPainel] = useState({ resumo: null, itens: [], comprados: [] })
  const [loading, setLoading] = useState(true)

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
    } catch (err) {
      if (signal?.aborted) return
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
        toast.success('Item atualizado!')
      } else {
        saved = await purchasePlanningService.criarItem(payload)
        toast.success('Item adicionado à lista!')
      }

      if (imageFile && saved?.id) {
        await purchasePlanningService.enviarImagemItem(saved.id, imageFile)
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
      toast.success('Meta vinculada!')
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
      toast.success('Meta desvinculada!')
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
      toast.success('Item excluído!')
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
      toast.success(
        registrarDespesa
          ? 'Compra registrada! Transação criada automaticamente.'
          : 'Compra registrada sem lançamento de despesa.'
      )
      setBuyOpen(false)
      setBuyTarget(null)
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao registrar compra')
    } finally {
      setBuyingId(null)
    }
  }

  const abrirHistorico = (item) => {
    setHistoryTarget(item)
    setHistoryOpen(true)
  }

  const resumo = painel.resumo
  const itens = painel.itens ?? []
  const comprados = painel.comprados ?? []
  // PULSO-TASK-206 (PRD-02 / RN-091): usar comprometimento total das parcelas no alerta global (> 30%)
  // const showAlert = shouldShowImpactAlert(resumo?.mediaImpactoRenda)
  const totalImpactoRenda = resumo?.totalImpactoRenda ?? resumo?.mediaImpactoRenda ?? 0
  const showAlert = shouldShowImpactAlert(totalImpactoRenda)

  return (
    <div className="purchase-planning-page">
      <header className="purchase-planning-page__header">
        <div>
          <h1 className="purchase-planning-page__title">Planejamento de Compra</h1>
          <p className="purchase-planning-page__subtitle">
            Planeje suas compras de forma inteligente e sem comprometer seu futuro.
          </p>
        </div>
        <div className="purchase-planning-page__actions">
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={abrirNovo}>
            Novo Item
          </Button>
        </div>
      </header>

      {showAlert ? <PurchasePlanningAlert totalImpactoRenda={totalImpactoRenda} /> : null}

      <div className="purchase-planning-page__layout">
        <div className="purchase-planning-page__main">
          <section className="purchase-planning-page__section">
            <div className="purchase-planning-page__panel-head">
              <h2>Itens desejados</h2>
            </div>

            {loading ? (
              <div className="purchase-planning-page__loading">
                <SpinnerDots center label="Carregando itens..." />
              </div>
            ) : itens.length ? (
              <ul className="pp-item-list" role="list">
                {itens.map((item) => (
                  <PurchaseItemCard
                    key={item.id}
                    item={item}
                    sobraMensal={resumo?.sobraMensal ?? 0}
                    buying={buyingId === item.id}
                    unlinking={unlinkingId === item.id}
                    onLinkGoal={abrirVincular}
                    onUnlinkGoal={handleDesvincular}
                    onBuy={abrirComprar}
                    onEdit={abrirEditar}
                    onDelete={abrirExcluir}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState
                className="purchase-planning-page__empty"
                icon={<ShoppingCart size={28} />}
                title="Nenhum item na lista"
                description="Adicione o que você deseja comprar e acompanhe quanto tempo levará para realizar."
                action={{
                  label: 'Adicionar item',
                  onClick: abrirNovo,
                  leftIcon: <Plus size={16} />,
                }}
              />
            )}
          </section>

          <section className="purchase-planning-page__panel purchase-planning-page__panel--recent">
            <div className="purchase-planning-page__panel-head">
              <h2>Comprados recentemente</h2>
            </div>
            <PurchaseRecentTable comprados={comprados} onViewDetails={abrirHistorico} />
          </section>
        </div>

        <PurchasePlanningSidebar resumo={resumo} loading={loading} />
      </div>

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
        title="Excluir item?"
        message={
          deleteTarget
            ? `Remover "${deleteTarget.nome}" (${formatCurrency(deleteTarget.valorEstimado)}) da lista?`
            : ''
        }
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        tone="danger"
        loading={deleting}
      />

      {/* PULSO-TASK-207 (PRD-14 / RN-092): escolha opcional de registrar a despesa mantendo padrão ativo */}
      <Modal
        isOpen={buyOpen}
        onClose={() => {
          if (buyingId) return
          setBuyOpen(false)
          setBuyTarget(null)
        }}
        size="sm"
        className="pp-form-modal"
      >
        <div className="pp-form">
          <header className="pp-form__header">
            <div>
              <h2>Registrar compra?</h2>
            </div>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel="Fechar"
              icon={<X size={18} />}
              onClick={() => {
                if (buyingId) return
                setBuyOpen(false)
                setBuyTarget(null)
              }}
            />
          </header>

          <div className="pp-form__body">
            {buyTarget ? (
              <p className="pp-form__hint">
                Marcar &quot;{buyTarget.nome}&quot; como comprado por{' '}
                {formatCurrency(buyTarget.valorEstimado)}?
              </p>
            ) : null}

            <Toggle
              checked={registrarDespesa}
              onChange={setRegistrarDespesa}
              label="Registrar despesa automaticamente"
              description="Cria uma transação de despesa na categoria Compras."
            />
          </div>

          <footer className="pp-form__footer">
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(buyingId)}
              onClick={() => {
                setBuyOpen(false)
                setBuyTarget(null)
              }}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={Boolean(buyingId)}
              leftIcon={<CheckCircle2 size={16} />}
              onClick={confirmarComprar}
            >
              Comprei!
            </Button>
          </footer>
        </div>
      </Modal>

      <PurchaseHistoryModal
        open={historyOpen}
        onClose={() => {
          setHistoryOpen(false)
          setHistoryTarget(null)
        }}
        item={historyTarget}
      />
    </div>
  )
}
