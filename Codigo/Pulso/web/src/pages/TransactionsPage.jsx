import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Tag, Tags } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { TransactionDestaque } from '@/components/features/transactions/TransactionDestaque.jsx'
import { TransactionFilters } from '@/components/features/transactions/TransactionFilters.jsx'
import { TransactionList } from '@/components/features/transactions/TransactionList.jsx'
import { TransactionFormModal } from '@/components/features/transactions/TransactionFormModal.jsx'
import { CategoryManageModal } from '@/components/features/categories/CategoryManageModal.jsx'
import { TagManageModal } from '@/components/features/tags/TagManageModal.jsx'
import { DeleteTransactionModal } from '@/components/features/transactions/DeleteTransactionModal.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { useDebounce } from '@/design-system/hooks/useDebounce.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Tela } from '@/components/tela/Tela.jsx'
import { obterDashboard } from '@/services/dashboardService.js'
import * as transactionService from '@/services/transactionService.js'
import * as tagService from '@/services/tagService.js'
import { useTransactionFilterOptions } from '@/hooks/useTransactionFilterOptions.js'
import {
  buildTransactionApiFiltros,
  DEFAULT_TRANSACTION_FILTROS,
  filtrosTransacaoFromSearchParams,
  filtrosTransacaoSaoPadrao,
  periodoFromFiltros,
} from '@/utils/transactionFilters.js'
import {
  datesIguais,
  formatDateParam,
  parseDateParam,
  periodoFromDateRange,
  periodoParaDateRange,
} from '@/utils/dateRangeFilterUtils.js'

const POR_PAGINA = 40
const semRepetir = (lista) => [...new Map(lista.map((tx) => [tx.id, tx])).values()]

export default function TransactionsPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [searchParams] = useSearchParams()
  const [filtros, setFiltros] = useState(() => filtrosTransacaoFromSearchParams(searchParams))
  const busca = useDebounce(filtros.busca, 400)
  const filtrosApi = useMemo(() => buildTransactionApiFiltros({ ...filtros, busca }), [filtros, busca])
  // objeto novo a cada escolha: a chave evita buscar de novo quando nada mudou de verdade
  const chave = JSON.stringify(filtrosApi)

  const [transacoes, setTransacoes] = useState([])
  const [paginasVistas, setPaginasVistas] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [resumo, setResumo] = useState(null)
  const [erroCarga, setErroCarga] = useState(false)
  const [loading, setLoading] = useState(true)
  const [buscandoMais, setBuscandoMais] = useState(false)
  const [mesVisto, setMesVisto] = useState(null)
  const [versao, setVersao] = useState(0)

  const { data: opcoesFiltro, reload: reloadOpcoesFiltro } = useTransactionFilterOptions()

  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('create')
  const [selectedTx, setSelectedTx] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [tagModalOpen, setTagModalOpen] = useState(false)

  const pedidoRef = useRef(null)

  /** Busca as `paginas` já abertas de uma vez, para editar no fim da lista não voltar ao começo. */
  const carregarDados = useCallback(
    async (paginas = 1) => {
      pedidoRef.current?.abort()
      const pedido = new AbortController()
      pedidoRef.current = pedido
      const { signal } = pedido
      const params = JSON.parse(chave)
      setLoading(true)
      try {
        const [resumoData, ...listas] = await Promise.all([
          transactionService.obterResumo(params, { signal }),
          ...Array.from({ length: paginas }, (_, i) =>
            transactionService.buscarTransacoes({ ...params, pagina: i + 1, limite: POR_PAGINA }, { signal })
          ),
        ])
        if (signal.aborted) return
        setErroCarga(false)
        setTransacoes(semRepetir(listas.flatMap((l) => l.transacoes)))
        setTotalPaginas(listas[0].paginas)
        setPaginasVistas(paginas)
        setResumo(resumoData)
      } catch (err) {
        if (signal.aborted || err.code === 'ERR_CANCELED') return
        // dados do filtro anterior não podem passar por resultado do novo
        setTransacoes([])
        setResumo(null)
        setTotalPaginas(1)
        setErroCarga(true)
        toastRef.current.error(err.response?.data?.message ?? 'Não consegui carregar as transações')
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    },
    [chave]
  )

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os dados do filtro escolhido
    carregarDados()
    return () => pedidoRef.current?.abort()
  }, [carregarDados])

  const buscarMais = async () => {
    const pedido = pedidoRef.current
    setBuscandoMais(true)
    try {
      const pagina = paginasVistas + 1
      const lista = await transactionService.buscarTransacoes({ ...JSON.parse(chave), pagina, limite: POR_PAGINA })
      // trocou o filtro enquanto buscava: essa página já não serve
      if (pedido !== pedidoRef.current) return
      setTransacoes((atual) => semRepetir([...atual, ...lista.transacoes]))
      setPaginasVistas(pagina)
      setTotalPaginas(lista.paginas)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui buscar mais')
    } finally {
      setBuscandoMais(false)
    }
  }

  // O dia a dia e os saldos vêm do resumo do mês, o mesmo da tela Início.
  const mes = periodoFromFiltros(filtros)
  const umMesSo = Boolean(filtros.dataInicio && filtros.dataFim) && periodoFromDateRange(filtros.dataFim) === mes
  const soPeriodo = !filtros.categoria && filtros.tipo === 'TODOS' && filtros.recurso === 'TODOS' && !busca
  useEffect(() => {
    if (!umMesSo) return undefined
    const pedido = new AbortController()
    obterDashboard({ mes }, { signal: pedido.signal })
      .then((dados) => setMesVisto({ mes, serie: dados.receitasDespesas?.serie ?? [], recursos: dados.recursos ?? [] }))
      .catch(() => {
        // sem o gráfico a tela continua inteira; o erro da lista já avisa
      })
    return () => pedido.abort()
  }, [mes, umMesSo, versao])

  const doMes = umMesSo && mesVisto?.mes === mes ? mesVisto : null
  const saldos = Object.fromEntries((doMes?.recursos ?? []).map((r) => [r.tipo, formatCurrency(Number(r.saldo))]))
  const umDia = datesIguais(filtros.dataInicio, filtros.dataFim) ? formatDateParam(filtros.dataInicio) : null

  const escolherDia = (dia) => {
    const { start, end } = periodoParaDateRange(mes)
    const data = parseDateParam(dia)
    setFiltros((f) => ({
      ...f,
      ...(umDia === dia ? { dataInicio: start, dataFim: end } : { dataInicio: data, dataFim: data }),
    }))
  }

  const limpar = () => setFiltros(DEFAULT_TRANSACTION_FILTROS())
  const recarregar = () => {
    setVersao((v) => v + 1)
    return carregarDados(paginasVistas)
  }

  const abrirCriar = () => {
    setModalMode('create')
    setSelectedTx(null)
    setModalOpen(true)
  }

  const abrirEditar = (tx) => {
    setModalMode('edit')
    setSelectedTx(tx)
    setModalOpen(true)
  }

  const resolverTags = async (tagIds = [], tagNames = []) => {
    const ids = [...tagIds]
    for (const nome of tagNames) {
      const tag = await tagService.criarTag(nome)
      ids.push(tag.id)
    }
    return [...new Set(ids)]
  }

  const handleSubmit = async (payload) => {
    setSubmitting(true)
    try {
      const tags = await resolverTags(payload.tags, payload.tagNames)
      const body = {
        tipo: payload.tipo,
        categoriaId: payload.categoriaId,
        recurso: payload.recurso,
        recursoDestino: payload.recursoDestino,
        valor: payload.valor,
        descricao: payload.descricao,
        data: payload.data,
        tags,
        recorrente: payload.recorrente,
        regraRecorrencia: payload.regraRecorrencia,
      }

      if (modalMode === 'edit' && selectedTx) {
        await transactionService.atualizarTransacao(selectedTx.id, body)
        toast.success('Transação atualizada com sucesso!')
      } else {
        await transactionService.criarTransacao(body)
        toast.success(
          payload.recorrente
            ? 'Transação recorrente criada! Ela será gerada automaticamente 🔄'
            : 'Transação criada com sucesso! 💜'
        )
      }

      setModalOpen(false)
      await recarregar()
      await reloadOpcoesFiltro()
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Erro ao salvar transação'
      toast.error(msg)
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const handleConfirmDelete = async ({ excluirFuturas, dataCorte }) => {
    setDeleting(true)
    try {
      const id = deleteTarget?.id
      const isMae = Boolean(deleteTarget?.recorrente && !deleteTarget?.paiId)
      await transactionService.excluirTransacao(id, excluirFuturas, dataCorte)
      toast.success(
        excluirFuturas
          ? isMae
            ? 'Série recorrente excluída.'
            : 'Recorrência encerrada. O histórico anterior foi mantido.'
          : 'Transação excluída'
      )
      setDeleteOpen(false)
      setModalOpen(false)
      setDeleteTarget(null)
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir transação')
    } finally {
      setDeleting(false)
    }
  }

  const acoes = (
    <>
      <Button variant="outline" leftIcon={<Tag size={18} />} onClick={() => setTagModalOpen(true)}>
        Tags
      </Button>
      <Button variant="outline" leftIcon={<Tags size={18} />} onClick={() => setCategoryModalOpen(true)}>
        Categorias
      </Button>
      <Button className="tx-nova" leftIcon={<Plus size={18} />} onClick={abrirCriar}>
        Nova transação
      </Button>
    </>
  )

  return (
    <Tela titulo="Transações" acoes={acoes}>
      {/* sem resposta não há resultado: zero pareceria verdade */}
      {erroCarga && !loading ? null : (
        <TransactionDestaque
          resumo={resumo}
          loading={loading}
          recurso={filtros.recurso === 'TODOS' ? null : filtros.recurso}
          serie={soPeriodo ? doMes?.serie : null}
          periodo={mes}
          hoje={formatDateParam(new Date())}
          diaEscolhido={umDia}
          onDia={escolherDia}
        />
      )}

      <TransactionFilters
        filtros={filtros}
        opcoes={opcoesFiltro}
        saldos={saldos}
        onChange={setFiltros}
        onLimpar={limpar}
      />

      {erroCarga && !loading ? (
        <ErrorState
          title="Não consegui carregar as transações"
          message="Elas estão guardadas, foi só a busca que falhou."
          onRetry={recarregar}
        />
      ) : (
        <TransactionList
          transacoes={transacoes}
          loading={loading}
          filtrada={!filtrosTransacaoSaoPadrao(filtros)}
          onEdit={abrirEditar}
          onNova={abrirCriar}
          onLimpar={limpar}
          temMais={paginasVistas < totalPaginas}
          onMais={buscarMais}
          buscandoMais={buscandoMais}
        />
      )}

      <TransactionFormModal
        open={modalOpen}
        mode={modalMode}
        transacao={selectedTx}
        opcoes={opcoesFiltro}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        onDelete={() => {
          setDeleteTarget(selectedTx)
          setDeleteOpen(true)
        }}
        submitting={submitting}
      />

      <DeleteTransactionModal
        open={deleteOpen}
        transacao={deleteTarget}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />

      <CategoryManageModal
        open={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        onChanged={reloadOpcoesFiltro}
        tipoInicial={filtros.tipo === 'RECEITA' ? 'RECEITA' : 'DESPESA'}
      />

      <TagManageModal open={tagModalOpen} onClose={() => setTagModalOpen(false)} onChanged={reloadOpcoesFiltro} />
    </Tela>
  )
}
