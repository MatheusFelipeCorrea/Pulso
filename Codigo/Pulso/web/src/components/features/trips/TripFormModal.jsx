import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { VincularMeta } from '@/components/features/goals/VincularMeta.jsx'
import { Mala } from '@/components/illustrations/desenhos/Mala.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import * as moedaService from '@/services/moedaService.js'
import * as viagemService from '@/services/viagemService.js'
import { formatarCotacao } from '@/utils/cambio.js'
import { formatTripDestinationDisplay } from '@/utils/tripDestinationDisplay.js'
import { CurrencyFlag } from './CurrencyFlag.jsx'
import { CurrencySearchPicker } from './CurrencySearchPicker.jsx'
import { DestinationSearchPicker } from './DestinationSearchPicker.jsx'
import { diasPraIr, falarFalta } from './falasDaViagem.js'
import { usePaisagem } from './usePaisagem.js'

const SEM_VIAGENS = []

const emptyForm = () => ({
  destino: '',
  destinoMeta: null,
  moeda: 'BRL',
  dataPrevista: null,
  vincularMeta: false,
  metaId: null,
  viagemVinculadaId: null,
  vincularGrupo: false,
  grupoId: null,
})

export function TripFormModal({
  open,
  onClose,
  onSubmit,
  onDelete,
  viagem = null,
  catalog = [],
  metas = [],
  submitting = false,
  deleting = false,
  onCreateGoal,
  defaultVincularMeta = false,
  groupMode = false,
  grupo = null,
  existingTrips = [],
  grupos = [],
}) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [cotacao, setCotacao] = useState(null)
  const isEdit = Boolean(viagem) && !groupMode
  const isGroupEdit = Boolean(viagem) && groupMode
  const paisagem = usePaisagem(form)
  const memberCount = grupo?.quantidadeMembros ?? grupo?.membros?.length ?? 0

  const grupoOptions = useMemo(
    () =>
      (grupos ?? []).map((g) => ({
        value: g.id,
        label: g.nome,
      })),
    [grupos]
  )

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setError('')
    if (viagem && !groupMode) {
      setForm({
        destino: viagem.destino ?? '',
        destinoMeta: viagem.destinoMeta ?? null,
        moeda: viagem.moeda ?? 'USD',
        dataPrevista: viagem.dataPrevista ? new Date(viagem.dataPrevista) : null,
        vincularMeta: defaultVincularMeta || Boolean(viagem.metaId),
        metaId: viagem.metaId ?? null,
        viagemVinculadaId: null,
      })
    } else if (viagem && groupMode) {
      setForm({
        ...emptyForm(),
        destino: viagem.destino ?? '',
        destinoMeta: viagem.destinoMeta ?? null,
        moeda: viagem.moeda ?? 'BRL',
        dataPrevista: viagem.dataPrevista ? new Date(viagem.dataPrevista) : null,
      })
    } else {
      setForm(emptyForm())
    }
  }, [open, viagem, defaultVincularMeta, groupMode])

  useEffect(() => {
    if (!open || !viagem?.destino || form.destinoMeta?.catalogId) return

    let active = true
    const seed = viagem.destino.split(',')[0]?.trim() || viagem.destino

    viagemService
      .listarDestinosViagem({ q: seed, limit: 10 })
      .then((data) => {
        if (!active) return

        const match =
          data.destinos?.find((item) => item.destino === viagem.destino) ??
          data.destinos?.find((item) => item.label === seed)

        if (!match) return

        setForm((prev) => ({
          ...prev,
          destino: match.destino,
          destinoMeta: {
            source: match.source ?? (match.geonameId ? 'geonames' : 'catalog'),
            geonameId: match.geonameId ?? null,
            catalogId: match.id,
            iata: match.iata,
            label: match.label,
            region: match.subtitle?.split(',')[0]?.trim() || null,
            countryCode: match.countryCode,
            countryName: match.countryName,
            moedaSugerida: match.moedaSugerida,
            domestic: match.domestic,
          },
        }))
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [open, viagem, form.destinoMeta?.catalogId])

  const searchDestinos = useCallback(async (query) => {
    const data = await viagemService.listarDestinosViagem({ q: query, limit: 20 })
    return data.destinos ?? []
  }, [])

  useEffect(() => {
    if (!open || !form.moeda || form.moeda === 'BRL') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
      setCotacao(null)
      return
    }
    let active = true
    moedaService
      .listarCotacoes([form.moeda])
      .then((data) => {
        if (!active) return
        setCotacao(data.cotacoes?.[0] ?? null)
      })
      .catch(() => {
        if (active) setCotacao(null)
      })
    return () => {
      active = false
    }
  }, [open, form.moeda])

  const handleSelectExistingTrip = (trip) => {
    if (!trip) {
      setForm((prev) => ({ ...prev, viagemVinculadaId: null }))
      return
    }

    setForm((prev) => ({
      ...prev,
      destino: trip.destino ?? '',
      destinoMeta: trip.destinoMeta ?? null,
      moeda: trip.moeda ?? prev.moeda,
      dataPrevista: trip.dataPrevista ? new Date(trip.dataPrevista) : null,
      viagemVinculadaId: trip.id,
      vincularMeta: false,
      metaId: null,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const destinoOriginalMantido = isGroupEdit && form.destino === viagem.destino
    if (
      !destinoOriginalMantido &&
      !form.viagemVinculadaId &&
      !form.destinoMeta?.catalogId &&
      !form.destinoMeta?.geonameId
    ) {
      setError('Escolhe um destino da lista que aparece quando você digita.')
      return
    }
    if (!form.dataPrevista) {
      setError('Escolhe quando você quer ir.')
      return
    }
    if (!groupMode && form.vincularMeta && !form.metaId) {
      setError('Escolhe a meta dessa viagem.')
      return
    }

    if (!groupMode && form.vincularGrupo && !form.grupoId) {
      setError('Escolhe o grupo.')
      return
    }

    const payload = {
      destino: form.destino.trim(),
      destinoMeta: form.destinoMeta,
      moeda: form.moeda,
      dataPrevista: form.dataPrevista.toISOString(),
      metaId: !groupMode && form.vincularMeta ? form.metaId : null,
      viagemId: form.viagemVinculadaId ?? null,
      grupoId: !groupMode && form.vincularGrupo ? form.grupoId : null,
    }

    try {
      await onSubmit?.(payload)
    } catch (err) {
      setError(err.response?.data?.message ?? 'Não consegui salvar a viagem.')
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="xl"
      capa={{
        titulo: isGroupEdit
          ? 'Editar viagem do grupo'
          : groupMode
            ? 'Viagem do grupo'
            : isEdit
              ? 'Editar viagem'
              : 'Pra onde vamos?',
        texto:
          groupMode && grupo
            ? `${grupo.nome}, ${memberCount} ${memberCount === 1 ? 'membro' : 'membros'}`
            : 'Escolhe o lugar e o dia.',
        cor: 'azul',
        desenho: <Mala />,
      }}
    >
      <CorpoDaJanela
        onSubmit={handleSubmit}
        rodape={
          <>
            {isEdit || (isGroupEdit && onDelete) ? (
              <Button
                type="button"
                variant="ghost"
                leftIcon={<Trash2 size={18} />}
                loading={deleting}
                onClick={() => onDelete?.(viagem)}
              >
                {isGroupEdit ? 'Desvincular' : 'Excluir'}
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={submitting}>
              {isEdit || isGroupEdit ? 'Salvar alterações' : groupMode ? 'Pôr no grupo' : 'Criar viagem'}
            </Button>
          </>
        }
      >
        <div className="com-previa">
          <Cartaz
            as="div"
            claro
            {...paisagem}
            icone={<CurrencyFlag code={form.moeda} size={26} />}
            nome={form.destino ? formatTripDestinationDisplay(form.destino, form.destinoMeta) : 'Seu destino'}
            aviso={form.dataPrevista ? falarFalta(diasPraIr(form.dataPrevista.toISOString())) : null}
          >
            {cotacao && form.moeda !== 'BRL' ? (
              <div>
                1 {form.moeda} custa
                <strong className="cartaz__valor">{formatarCotacao(cotacao.bid)}</strong>
                Na hora de trocar o valor pode ser um pouco diferente.
              </div>
            ) : null}
          </Cartaz>
          <div className="com-previa__campos">
            <DestinationSearchPicker
              label="Pra onde"
              destino={form.destino}
              destinoMeta={form.destinoMeta}
              onSearch={searchDestinos}
              existingTrips={groupMode && !isGroupEdit ? existingTrips : SEM_VIAGENS}
              linkedTripId={form.viagemVinculadaId}
              onSelectExistingTrip={groupMode && !isGroupEdit ? handleSelectExistingTrip : undefined}
              onChange={({ destino, destinoMeta, moedaSugerida }) =>
                setForm((prev) => ({
                  ...prev,
                  destino,
                  destinoMeta,
                  moeda:
                    moedaSugerida && catalog.some((item) => item.code === moedaSugerida) ? moedaSugerida : prev.moeda,
                }))
              }
              placeholder={groupMode ? 'Uma viagem sua ou um lugar novo' : 'Vitória, Buenos Aires, Paris'}
            />
            <DatePicker
              label="Quando"
              value={form.dataPrevista}
              onChange={(date) => setForm((prev) => ({ ...prev, dataPrevista: date, viagemVinculadaId: null }))}
              minDate={new Date()}
              placeholder="Escolher o dia"
            />
            <CurrencySearchPicker
              label="Moeda de lá"
              catalog={catalog}
              value={form.moeda}
              onChange={(moeda) => setForm((prev) => ({ ...prev, moeda, viagemVinculadaId: null }))}
            />
            {groupMode ? null : (
              <>
                <Toggle
                  checked={form.vincularMeta}
                  onChange={(vincularMeta) =>
                    setForm((prev) => ({ ...prev, vincularMeta, metaId: vincularMeta ? prev.metaId : null }))
                  }
                  label="Juntar numa meta"
                  description="Mostra quanto você já guardou pra essa viagem."
                />
                {form.vincularMeta ? (
                  <>
                    <VincularMeta
                      comNova={false}
                      metas={metas}
                      valor={{ metaId: form.metaId, nova: {} }}
                      onChange={({ metaId }) => setForm((prev) => ({ ...prev, metaId }))}
                    />
                    <div>
                      <Button type="button" variant="secondary" leftIcon={<Plus size={18} />} onClick={onCreateGoal}>
                        Criar meta pra essa viagem
                      </Button>
                    </div>
                  </>
                ) : null}
                {isEdit || !grupoOptions.length ? null : (
                  <>
                    <Toggle
                      checked={form.vincularGrupo}
                      onChange={(vincularGrupo) =>
                        setForm((prev) => ({ ...prev, vincularGrupo, grupoId: vincularGrupo ? prev.grupoId : null }))
                      }
                      label="É de um grupo"
                      description="Quem tá no grupo vê a viagem e os gastos dela."
                    />
                    {form.vincularGrupo ? (
                      <Pergunta titulo="Qual grupo?">
                        <Chips
                          aria-label="Grupo"
                          value={form.grupoId}
                          onChange={(grupoId) => setForm((prev) => ({ ...prev, grupoId }))}
                          options={grupoOptions}
                        />
                      </Pergunta>
                    ) : null}
                  </>
                )}
              </>
            )}
          </div>
        </div>
        {error ? (
          <p className="pergunta__erro" role="alert">
            {error}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
