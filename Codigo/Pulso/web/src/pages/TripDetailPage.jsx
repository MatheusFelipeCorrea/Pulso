import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Wallet } from 'lucide-react'
import { GoalFormModal } from '@/components/features/goals/GoalFormModal.jsx'
import { CurrencyFlag } from '@/components/features/trips/CurrencyFlag.jsx'
import { DeleteTripExpenseModal } from '@/components/features/trips/DeleteTripExpenseModal.jsx'
import { DeleteTripObservationModal } from '@/components/features/trips/DeleteTripObservationModal.jsx'
import { diaPorExtenso, diasPraIr, falarFalta } from '@/components/features/trips/falasDaViagem.js'
import { TripExpenseFormModal } from '@/components/features/trips/TripExpenseFormModal.jsx'
import { TripFormModal } from '@/components/features/trips/TripFormModal.jsx'
import { TripObservationFormModal } from '@/components/features/trips/TripObservationFormModal.jsx'
import { TripAnotacoes, TripGastos, TripMeta, TripTransporte } from '@/components/features/trips/TripQuadros.jsx'
import { usePaisagem } from '@/components/features/trips/usePaisagem.js'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import * as metaService from '@/services/metaService.js'
import * as moedaService from '@/services/moedaService.js'
import * as viagemService from '@/services/viagemService.js'
import { formatarCotacao } from '@/utils/cambio.js'
import { formatTripDestinationDisplay } from '@/utils/tripDestinationDisplay.js'
import { formatTripMoney, formatTripRateUpdatedAt, parseValidRate, resolveTripTotals } from '@/utils/tripDetailUtils.js'
import { getSavedTripOriginId, saveTripOriginId } from '@/utils/tripOriginStorage.js'

export default function TripDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [viagem, setViagem] = useState(null)
  const [catalog, setCatalog] = useState([])
  const [catalogMap, setCatalogMap] = useState({})
  const [metas, setMetas] = useState([])
  const [cotacao, setCotacao] = useState(null)
  const [loading, setLoading] = useState(true)

  const [tripFormOpen, setTripFormOpen] = useState(false)
  const [tripFormLinkMeta, setTripFormLinkMeta] = useState(false)
  const [tripSubmitting, setTripSubmitting] = useState(false)

  const [goalFormOpen, setGoalFormOpen] = useState(false)
  const [goalSubmitting, setGoalSubmitting] = useState(false)

  const [expenseOpen, setExpenseOpen] = useState(false)
  const [expenseTarget, setExpenseTarget] = useState(null)
  const [expenseSubmitting, setExpenseSubmitting] = useState(false)

  const [deleteExpenseOpen, setDeleteExpenseOpen] = useState(false)
  const [deleteExpenseTarget, setDeleteExpenseTarget] = useState(null)
  const [deletingExpense, setDeletingExpense] = useState(false)

  const [observationOpen, setObservationOpen] = useState(false)
  const [observationTarget, setObservationTarget] = useState(null)
  const [observationSubmitting, setObservationSubmitting] = useState(false)

  const [deleteObservationOpen, setDeleteObservationOpen] = useState(false)
  const [deleteObservationTarget, setDeleteObservationTarget] = useState(null)
  const [deletingObservation, setDeletingObservation] = useState(false)

  const [mediaPassagem, setMediaPassagem] = useState(null)
  const [mediaPassagemLoading, setMediaPassagemLoading] = useState(false)
  const [tripOrigins, setTripOrigins] = useState([])
  const [tripOriginId, setTripOriginId] = useState(() => getSavedTripOriginId())

  const carregar = useCallback(async () => {
    const [viagemData, catalogData, metasData] = await Promise.all([
      viagemService.buscarViagem(id),
      moedaService.obterCatalogo(),
      metaService.buscarMetas({ status: 'ATIVA', limite: 50, pagina: 1 }),
    ])

    const moedas = catalogData.moedas ?? []
    setViagem(viagemData)
    setCatalog(moedas)
    setCatalogMap(Object.fromEntries(moedas.map((item) => [item.code, item])))
    setMetas(metasData.metas ?? metasData ?? [])

    if (viagemData.moeda && viagemData.moeda !== 'BRL') {
      // PULSO-TASK-214 (BUG-19): cotação indisponível não redireciona para /trips;
      // a barra lateral mostra "Cotação indisponível".
      try {
        const rates = await moedaService.listarCotacoes([viagemData.moeda])
        setCotacao(rates.cotacoes?.[0] ?? null)
      } catch {
        setCotacao(null)
      }
    } else {
      setCotacao(null)
    }
  }, [id])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setLoading(true)

    carregar()
      .catch((err) => {
        if (controller.signal.aborted) return
        toast.error(err.response?.data?.message ?? 'Erro ao carregar viagem')
        navigate('/trips', { replace: true })
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [carregar, navigate, toast])

  useEffect(() => {
    const controller = new AbortController()

    viagemService
      .listarOrigensViagem({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setTripOrigins(data.origens ?? [])
      })
      .catch(() => {
        if (!controller.signal.aborted) setTripOrigins([])
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!viagem?.id) return undefined

    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setMediaPassagemLoading(true)

    viagemService
      .obterMediaPassagem(viagem.id, {
        origem: tripOriginId,
        signal: controller.signal,
      })
      .then((data) => {
        if (!controller.signal.aborted) setMediaPassagem(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setMediaPassagem(null)
      })
      .finally(() => {
        if (!controller.signal.aborted) setMediaPassagemLoading(false)
      })

    return () => controller.abort()
  }, [viagem?.id, tripOriginId])

  const tripOriginOptions = useMemo(
    () =>
      tripOrigins.map((item) => ({
        value: item.id,
        label: item.label,
      })),
    [tripOrigins]
  )

  const handleTripOriginChange = (nextOriginId) => {
    setTripOriginId(nextOriginId)
    saveTripOriginId(nextOriginId)
  }

  const paisagem = usePaisagem(viagem)
  const currencyMeta = catalogMap[viagem?.moeda] ?? { code: viagem?.moeda, name: viagem?.moeda }
  // PULSO-TASK-215 (PRD-11): totais vêm da API somando cada pretensão conforme sua moeda;
  // `resolveTripTotals` mantém o cálculo antigo (BUG-19) se a API não enviar os campos novos.
  const totals = useMemo(() => resolveTripTotals(viagem, cotacao?.bid), [viagem, cotacao?.bid])
  const totalMoeda = totals.totalMoeda
  const expenseRateBid = useMemo(() => {
    if (viagem?.moeda === 'BRL') return 1
    const bid = Number(cotacao?.bid)
    return Number.isFinite(bid) && bid > 0 ? bid : null
  }, [viagem?.moeda, cotacao?.bid])

  const openNewExpense = () => {
    setExpenseTarget(null)
    setExpenseOpen(true)
  }

  const openEditExpense = (despesa) => {
    setExpenseTarget(despesa)
    setExpenseOpen(true)
  }

  const openDeleteExpense = (despesa) => {
    setDeleteExpenseTarget(despesa)
    setDeleteExpenseOpen(true)
  }

  const handleExpenseSubmit = async (payload) => {
    setExpenseSubmitting(true)
    try {
      const updated = expenseTarget
        ? await viagemService.editarDespesa(viagem.id, expenseTarget.id, payload)
        : await viagemService.criarDespesa(viagem.id, payload)

      setViagem(updated)
      toast.success(expenseTarget ? 'Gasto salvo' : 'Gasto na conta')
      setExpenseOpen(false)
      setExpenseTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui salvar o gasto')
      throw err
    } finally {
      setExpenseSubmitting(false)
    }
  }

  const confirmDeleteExpense = async () => {
    if (!deleteExpenseTarget || !viagem) return
    setDeletingExpense(true)
    try {
      const updated = await viagemService.excluirDespesa(viagem.id, deleteExpenseTarget.id)
      setViagem(updated)
      toast.success('Gasto excluído')
      setDeleteExpenseOpen(false)
      setDeleteExpenseTarget(null)
      setExpenseOpen(false)
      setExpenseTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui excluir o gasto')
    } finally {
      setDeletingExpense(false)
    }
  }

  const openNewObservation = () => {
    setObservationTarget(null)
    setObservationOpen(true)
  }

  const openEditObservation = (observacao) => {
    setObservationTarget(observacao)
    setObservationOpen(true)
  }

  const openDeleteObservation = (observacao) => {
    setDeleteObservationTarget(observacao)
    setDeleteObservationOpen(true)
  }

  const handleObservationSubmit = async (payload) => {
    setObservationSubmitting(true)
    try {
      const updated = observationTarget
        ? await viagemService.editarObservacao(viagem.id, observationTarget.id, payload)
        : await viagemService.criarObservacao(viagem.id, payload)

      setViagem(updated)
      toast.success(observationTarget ? 'Anotação salva' : 'Anotado')
      setObservationOpen(false)
      setObservationTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui salvar a anotação')
      throw err
    } finally {
      setObservationSubmitting(false)
    }
  }

  const confirmDeleteObservation = async () => {
    if (!deleteObservationTarget || !viagem) return
    setDeletingObservation(true)
    try {
      const updated = await viagemService.excluirObservacao(viagem.id, deleteObservationTarget.id)
      setViagem(updated)
      toast.success('Anotação excluída')
      setDeleteObservationOpen(false)
      setDeleteObservationTarget(null)
      setObservationOpen(false)
      setObservationTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não consegui excluir a anotação')
    } finally {
      setDeletingObservation(false)
    }
  }

  const openLinkGoal = () => {
    setTripFormLinkMeta(true)
    setTripFormOpen(true)
  }

  const handleTripSave = async (payload) => {
    if (!viagem) return
    setTripSubmitting(true)
    try {
      await viagemService.editarViagem(viagem.id, payload)
      await carregar()
      toast.success('Viagem salva')
      setTripFormOpen(false)
      setTripFormLinkMeta(false)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não foi possível atualizar a viagem')
      throw err
    } finally {
      setTripSubmitting(false)
    }
  }

  const handleCreateGoal = async (payload) => {
    setGoalSubmitting(true)
    try {
      await metaService.criarMeta(payload)
      toast.success('Meta criada')
      setGoalFormOpen(false)
      const metasData = await metaService.buscarMetas({ status: 'ATIVA', limite: 50, pagina: 1 })
      setMetas(metasData.metas ?? metasData ?? [])
    } finally {
      setGoalSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="viagem-tela" role="status" aria-label="Abrindo a viagem">
        <Skeleton variant="card" height={300} />
        <div className="duas">
          <Skeleton variant="card" height={320} />
          <Skeleton variant="card" height={320} />
        </div>
      </div>
    )
  }

  if (!viagem) return null

  const dias = diasPraIr(viagem.dataPrevista)
  const fora = viagem.moeda !== 'BRL'
  const bid = parseValidRate(cotacao?.bid)

  return (
    <div className="viagem-tela">
      <header className="viagem-tela__topo">
        <Link to="/trips" className="voltar">
          <ArrowLeft size={18} aria-hidden="true" />
          Viagens
        </Link>
        <Button variant="outline" leftIcon={<Pencil size={18} />} onClick={() => setTripFormOpen(true)}>
          Editar
        </Button>
      </header>

      <section className="viagem-capa">
        <div className="viagem-capa__texto">
          <CurrencyFlag code={viagem.moeda} size={48} />
          <h1>{formatTripDestinationDisplay(viagem.destino, viagem.destinoMeta)}</h1>
          <p>{diaPorExtenso(viagem.dataPrevista)}</p>
          {dias > 0 ? (
            <p className="viagem-capa__dias">
              <strong>{dias}</strong>
              {dias === 1 ? 'dia pra ir' : 'dias pra ir'}
            </p>
          ) : (
            <p className="viagem-capa__dias">{falarFalta(dias)}</p>
          )}
        </div>
        <div className="viagem-capa__cena">
          {paisagem.foto ? (
            <img src={paisagem.foto} alt="" referrerPolicy="no-referrer" onError={paisagem.onFotoErro} />
          ) : (
            <Cena id={paisagem.cena} />
          )}
        </div>
      </section>

      <ul className="numeros-soltos" aria-label="Resumo da viagem">
        <li className="ds-card">
          <Tile cor="verde" tamanho={46}>
            <Wallet size={22} />
          </Tile>
          <span>
            Total previsto
            <strong>{fora ? formatTripMoney(totalMoeda, viagem.moeda) : formatTripMoney(totals.totalBrl)}</strong>
            {fora && totals.totalBrl != null ? <small>{formatTripMoney(totals.totalBrl)}</small> : null}
          </span>
        </li>
        {fora ? (
          <li className="ds-card">
            <CurrencyFlag code={viagem.moeda} size={46} />
            <span>
              1 {(currencyMeta.name ?? viagem.moeda).toLowerCase()} custa
              <strong>{bid ? formatarCotacao(bid) : 'Cotação indisponível'}</strong>
              {bid && formatTripRateUpdatedAt(cotacao.updatedAt) ? (
                <small>{formatTripRateUpdatedAt(cotacao.updatedAt)}</small>
              ) : null}
            </span>
          </li>
        ) : null}
      </ul>

      <div className="duas">
        <TripGastos
          despesas={viagem.despesas}
          moeda={viagem.moeda}
          onNovo={openNewExpense}
          onEditar={openEditExpense}
          onExcluir={openDeleteExpense}
        />
        <TripMeta meta={viagem.meta} onVincular={openLinkGoal} />
      </div>
      <div className="duas">
        <TripAnotacoes
          observacoes={viagem.observacoes}
          onNova={openNewObservation}
          onEditar={openEditObservation}
          onExcluir={openDeleteObservation}
        />
        <TripTransporte
          dados={mediaPassagem}
          loading={mediaPassagemLoading}
          origem={tripOriginId}
          origens={tripOriginOptions}
          onOrigem={handleTripOriginChange}
        />
      </div>

      <TripExpenseFormModal
        open={expenseOpen}
        onClose={() => {
          setExpenseOpen(false)
          setExpenseTarget(null)
        }}
        viagem={viagem}
        despesa={expenseTarget}
        valueCurrency={viagem.moeda}
        rateBid={expenseRateBid}
        totalAtual={totalMoeda}
        submitting={expenseSubmitting}
        onSubmit={handleExpenseSubmit}
        onDelete={() => openDeleteExpense(expenseTarget)}
      />

      <DeleteTripExpenseModal
        open={deleteExpenseOpen}
        onClose={() => {
          setDeleteExpenseOpen(false)
          setDeleteExpenseTarget(null)
        }}
        onConfirm={confirmDeleteExpense}
        despesa={deleteExpenseTarget}
        loading={deletingExpense}
      />

      <TripObservationFormModal
        open={observationOpen}
        onClose={() => {
          setObservationOpen(false)
          setObservationTarget(null)
        }}
        viagem={viagem}
        observacao={observationTarget}
        submitting={observationSubmitting}
        onSubmit={handleObservationSubmit}
        onDelete={() => openDeleteObservation(observationTarget)}
      />

      <DeleteTripObservationModal
        open={deleteObservationOpen}
        onClose={() => {
          setDeleteObservationOpen(false)
          setDeleteObservationTarget(null)
        }}
        onConfirm={confirmDeleteObservation}
        observacao={deleteObservationTarget}
        loading={deletingObservation}
      />

      <TripFormModal
        open={tripFormOpen}
        onClose={() => {
          setTripFormOpen(false)
          setTripFormLinkMeta(false)
        }}
        onSubmit={handleTripSave}
        viagem={viagem}
        catalog={catalog}
        metas={metas}
        submitting={tripSubmitting}
        defaultVincularMeta={tripFormLinkMeta}
        onCreateGoal={() => setGoalFormOpen(true)}
      />

      <GoalFormModal
        open={goalFormOpen}
        onClose={() => setGoalFormOpen(false)}
        onSubmit={handleCreateGoal}
        submitting={goalSubmitting}
      />
    </div>
  )
}
