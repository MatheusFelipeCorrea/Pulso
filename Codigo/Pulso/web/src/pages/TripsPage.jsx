import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { GoalFormModal } from '@/components/features/goals/GoalFormModal.jsx'
import { AddFavoriteCurrencyModal } from '@/components/features/trips/AddFavoriteCurrencyModal.jsx'
import { DeleteTripModal } from '@/components/features/trips/DeleteTripModal.jsx'
import { separarViagens } from '@/components/features/trips/falasDaViagem.js'
import { TripCambio } from '@/components/features/trips/TripCambio.jsx'
import { TripCard } from '@/components/features/trips/TripCard.jsx'
import { TripFormModal } from '@/components/features/trips/TripFormModal.jsx'
import { TripMoedas } from '@/components/features/trips/TripMoedas.jsx'
import { Mala } from '@/components/illustrations/desenhos/Mala.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import * as grupoService from '@/services/grupoService.js'
import * as metaService from '@/services/metaService.js'
import * as moedaService from '@/services/moedaService.js'
import * as viagemService from '@/services/viagemService.js'

export default function TripsPage() {
  const toast = useToast()

  const [catalog, setCatalog] = useState([])
  const [favoritas, setFavoritas] = useState([])
  const [ratesUpdatedAt, setRatesUpdatedAt] = useState(null)
  const [ratesUnavailable, setRatesUnavailable] = useState(false)
  const [viagens, setViagens] = useState([])
  const [metas, setMetas] = useState([])
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(true)
  const [falhou, setFalhou] = useState(false)
  const [aba, setAba] = useState('frente')
  const [moeda, setMoeda] = useState('USD')

  const [formOpen, setFormOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [goalFormOpen, setGoalFormOpen] = useState(false)
  const [goalSubmitting, setGoalSubmitting] = useState(false)

  const [favoriteModalOpen, setFavoriteModalOpen] = useState(false)
  const [favoriteSubmitting, setFavoriteSubmitting] = useState(false)

  const [deleteTripOpen, setDeleteTripOpen] = useState(false)
  const [deleteTripTarget, setDeleteTripTarget] = useState(null)

  const catalogMap = useMemo(() => Object.fromEntries(catalog.map((item) => [item.code, item])), [catalog])

  const recarregar = useCallback(async () => {
    // PULSO-TASK-214 (BUG-19): falha na cotação (ex.: 502 do provider) não derruba a lista de viagens.
    const [catalogData, favoritasData, viagensData, metasData, gruposData] = await Promise.all([
      moedaService.obterCatalogo(),
      moedaService.listarFavoritas().catch(() => null),
      viagemService.listarViagens(),
      metaService.buscarMetas({ status: 'ATIVA', limite: 50, pagina: 1 }),
      grupoService.listarGrupos().catch(() => []),
    ])

    setCatalog(catalogData.moedas ?? [])
    setRatesUnavailable(!favoritasData)
    setFavoritas(favoritasData?.favoritas ?? [])
    setRatesUpdatedAt(favoritasData?.atualizadoEm ?? null)
    setViagens(viagensData ?? [])
    setMetas(metasData.metas ?? metasData ?? [])
    setGrupos(gruposData ?? [])
  }, [])

  const carregar = useCallback(async () => {
    setLoading(true)
    try {
      await recarregar()
      setFalhou(false)
    } catch {
      setFalhou(true)
    } finally {
      setLoading(false)
    }
  }, [recarregar])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca ao abrir a tela
    carregar()
  }, [carregar])

  const abrirNova = () => {
    setSelected(null)
    setFormOpen(true)
  }

  const abrirEditar = (viagem) => {
    setSelected(viagem)
    setFormOpen(true)
  }

  const handleSalvar = async (payload) => {
    setSubmitting(true)
    try {
      if (selected) {
        await viagemService.editarViagem(selected.id, payload)
        toast.success('Viagem salva')
      } else {
        const viagem = await viagemService.criarViagem(payload)
        if (payload.grupoId) {
          // a viagem já existe: falhar aqui não pode deixar a janela aberta, senão tentar de novo cria outra
          try {
            await grupoService.criarViagemGrupo(payload.grupoId, { viagemId: viagem.id })
            toast.success('Viagem criada e posta no grupo')
          } catch {
            toast.warning('Viagem criada, mas não consegui pôr no grupo. Dá pra ligar por lá.')
          }
        } else toast.success('Viagem criada')
      }
      setFormOpen(false)
      setSelected(null)
      await recarregar()
    } finally {
      setSubmitting(false)
    }
  }

  const abrirExcluirViagem = (viagem) => {
    setDeleteTripTarget(viagem)
    setDeleteTripOpen(true)
  }

  const confirmarExcluirViagem = async () => {
    if (!deleteTripTarget) return
    setDeleting(true)
    try {
      await viagemService.excluirViagem(deleteTripTarget.id)
      toast.success('Viagem excluída')
      setDeleteTripOpen(false)
      setDeleteTripTarget(null)
      setFormOpen(false)
      setSelected(null)
      await recarregar()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir viagem')
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleFavorite = async (codigo) => {
    try {
      const data = await moedaService.removerFavorita(codigo)
      setFavoritas(data.favoritas ?? [])
      setRatesUpdatedAt(data.atualizadoEm ?? null)
      setRatesUnavailable(false)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao atualizar favoritos')
    }
  }

  const handleAddFavorite = async (codigo) => {
    setFavoriteSubmitting(true)
    try {
      const data = await moedaService.adicionarFavorita(codigo)
      setFavoritas(data.favoritas ?? [])
      setRatesUpdatedAt(data.atualizadoEm ?? null)
      setRatesUnavailable(false)
      toast.success('Tô acompanhando essa moeda')
      setFavoriteModalOpen(false)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Não foi possível adicionar a moeda')
      throw err
    } finally {
      setFavoriteSubmitting(false)
    }
  }

  const handleCriarMeta = async (payload) => {
    setGoalSubmitting(true)
    try {
      await metaService.criarMeta(payload)
      toast.success('Meta criada')
      setGoalFormOpen(false)
      const metasData = await metaService.buscarMetas({ status: 'ATIVA', limite: 50, pagina: 1 })
      setMetas(metasData.metas ?? [])
    } finally {
      setGoalSubmitting(false)
    }
  }

  const { frente, fui } = separarViagens(viagens)
  const lista = aba === 'fui' ? fui : frente

  return (
    <Tela
      titulo="Viagens"
      acoes={
        <Button leftIcon={<Plus size={18} />} onClick={abrirNova}>
          Nova viagem
        </Button>
      }
    >
      {falhou ? (
        <ErrorState
          title="Não consegui abrir suas viagens"
          message="Elas tão guardadas, foi só a busca que falhou."
          onRetry={carregar}
          loading={loading}
        />
      ) : loading && !viagens.length ? (
        <div className="cartazes">
          <Skeleton variant="card" height={360} />
          <Skeleton variant="card" height={360} />
          <Skeleton variant="card" height={360} />
        </div>
      ) : !viagens.length ? (
        <EmptyState
          title="Pra onde vamos?"
          description="Escolhe o destino e a data. Eu somo os gastos, converto a moeda e estimo a passagem."
          desenho={<Mala />}
          action={{ label: 'Planejar viagem', onClick: abrirNova, leftIcon: <Plus size={18} /> }}
        />
      ) : (
        <>
          {fui.length ? (
            <Chips
              aria-label="Quais viagens"
              value={aba}
              onChange={setAba}
              options={[
                { value: 'frente', label: `Pela frente ${frente.length}` },
                { value: 'fui', label: `Já fui ${fui.length}` },
              ]}
            />
          ) : null}
          {lista.length ? (
            <ul className="cartazes">
              {lista.map((viagem) => (
                <TripCard key={viagem.id} viagem={viagem} onEdit={abrirEditar} onDelete={abrirExcluirViagem} />
              ))}
            </ul>
          ) : (
            <p className="vazio-curto">Nenhuma viagem marcada pra frente.</p>
          )}
        </>
      )}

      <TripMoedas
        favoritas={favoritas}
        catalogMap={catalogMap}
        atualizadoEm={ratesUpdatedAt}
        semCotacao={ratesUnavailable}
        escolhida={moeda}
        onEscolher={setMoeda}
        onTirar={handleToggleFavorite}
        onNova={() => setFavoriteModalOpen(true)}
      />
      <TripCambio catalog={catalog} favoritas={favoritas} estrangeira={moeda} onEstrangeira={setMoeda} />

      <TripFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setSelected(null)
        }}
        onSubmit={handleSalvar}
        onDelete={abrirExcluirViagem}
        viagem={selected}
        catalog={catalog}
        metas={metas}
        submitting={submitting}
        deleting={deleting}
        onCreateGoal={() => setGoalFormOpen(true)}
        grupos={grupos}
      />

      <AddFavoriteCurrencyModal
        open={favoriteModalOpen}
        onClose={() => setFavoriteModalOpen(false)}
        onSubmit={handleAddFavorite}
        catalog={catalog}
        favoritas={favoritas}
        submitting={favoriteSubmitting}
      />

      <GoalFormModal
        open={goalFormOpen}
        onClose={() => setGoalFormOpen(false)}
        onSubmit={handleCriarMeta}
        submitting={goalSubmitting}
      />

      <DeleteTripModal
        open={deleteTripOpen}
        onClose={() => {
          setDeleteTripOpen(false)
          setDeleteTripTarget(null)
        }}
        onConfirm={confirmarExcluirViagem}
        viagem={deleteTripTarget}
        loading={deleting}
      />
    </Tela>
  )
}
