import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Copy, Pencil } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { BudgetCategorias } from '@/components/features/budget/BudgetCategorias.jsx'
import { BudgetEditModal } from '@/components/features/budget/BudgetEditModal.jsx'
import { BudgetResumo } from '@/components/features/budget/BudgetResumo.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import * as budgetService from '@/services/budgetService.js'
import { mesReferenciaAnterior, periodoAtual, periodoToMesReferencia } from '@/utils/budgetUtils.js'

const MES = /^\d{4}-(0[1-9]|1[0-2])$/

export default function BudgetPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast
  const [searchParams, setSearchParams] = useSearchParams()
  const pedido = searchParams.get('mes')
  const periodo = MES.test(pedido ?? '') ? pedido : periodoAtual()

  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [falhou, setFalhou] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [categoriaAberta, setCategoriaAberta] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [copying, setCopying] = useState(false)

  const carregar = useCallback(
    async (signal) => {
      setLoading(true)
      try {
        setStatus(await budgetService.obterStatusOrcamento(periodo, { signal }))
        setFalhou(false)
      } catch (err) {
        if (signal?.aborted || err.code === 'ERR_CANCELED') return
        setStatus(null)
        setFalhou(true)
        toastRef.current.error(err.response?.data?.message ?? 'Não consegui abrir o orçamento')
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [periodo]
  )

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os dados do mês escolhido
    carregar(controller.signal)
    return () => controller.abort()
  }, [carregar])

  const abrirModal = (categoriaId = null) => {
    setCategoriaAberta(categoriaId)
    setModalOpen(true)
  }

  const handleSalvar = async (payload) => {
    setSubmitting(true)
    try {
      await budgetService.salvarOrcamentos(payload)
      toast.success('Limites salvos')
      setModalOpen(false)
      await carregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui salvar os limites')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopiarMesAnterior = async () => {
    if (copying) return
    setCopying(true)
    try {
      const { quantidadeCopiada: n } = await budgetService.copiarOrcamento({
        mesOrigem: mesReferenciaAnterior(periodo),
        mesDestino: periodoToMesReferencia(periodo),
      })
      toast.success(n === 1 ? 'Copiei 1 limite' : `Copiei ${n} limites`)
      await carregar()
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Não consegui copiar os limites'
      if (err.response?.status === 404) toast.info('O mês anterior também não tinha limites.')
      else if (err.response?.status === 409) toast.warning(msg)
      else toast.error(msg)
    } finally {
      setCopying(false)
    }
  }

  const temLimite = (status?.categorias?.length ?? 0) > 0
  const mudarMes = (mes) => setSearchParams(mes === periodoAtual() ? {} : { mes }, { replace: true })

  return (
    <Tela
      titulo="Orçamento"
      acoes={
        <Button leftIcon={<Pencil size={18} />} onClick={() => abrirModal()} disabled={!status || loading}>
          Ajustar limites
        </Button>
      }
    >
      {falhou ? (
        <ErrorState
          title="Não consegui abrir o orçamento"
          message="Seus limites tão guardados, foi só a busca que falhou."
          onRetry={() => carregar()}
          loading={loading}
        />
      ) : (
        <>
          <BudgetResumo
            resumo={status?.resumo}
            renda={Number(status?.rendaMensalPlanejada ?? 0)}
            periodo={periodo}
            onChangePeriodo={mudarMes}
            loading={loading}
          />
          {!loading && !temLimite ? (
            <EmptyState
              title="Esse mês ainda não tem limite"
              description="Dá pra repetir os do mês passado ou começar do zero. Cada mês guarda os seus."
              action={{
                label: copying ? 'Copiando' : 'Usar os do mês passado',
                onClick: handleCopiarMesAnterior,
                leftIcon: <Copy size={18} />,
              }}
              secondaryAction={{
                label: 'Começar do zero',
                onClick: () => abrirModal(),
                leftIcon: <Pencil size={18} />,
              }}
            />
          ) : null}
          <BudgetCategorias
            categorias={status?.categorias}
            semLimite={status?.categoriasSemOrcamento}
            onAbrir={abrirModal}
          />
        </>
      )}

      <BudgetEditModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        mesReferencia={periodoToMesReferencia(periodo)}
        categoriasComLimite={status?.categorias}
        categoriasSemOrcamento={status?.categoriasSemOrcamento}
        rendaMensal={status?.rendaMensalPlanejada ?? 0}
        preselectCategoriaId={categoriaAberta}
        onSalvar={handleSalvar}
        submitting={submitting}
      />
    </Tela>
  )
}
