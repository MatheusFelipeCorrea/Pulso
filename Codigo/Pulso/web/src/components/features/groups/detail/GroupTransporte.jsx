import { useEffect, useState } from 'react'
import { TripTransporte } from '@/components/features/trips/TripQuadros.jsx'
import * as grupoService from '@/services/grupoService.js'
import { getSavedTripOriginId } from '@/utils/tripOriginStorage.js'

/** Preço para chegar no destino do grupo, saindo da cidade que a pessoa usa em Viagens. */
export function GroupTransporte({ grupoId }) {
  const [dados, setDados] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    grupoService
      .obterMediaPassagemViagemGrupo(grupoId, { origem: getSavedTripOriginId(), signal: controller.signal })
      .then((r) => {
        if (!controller.signal.aborted) setDados(r)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [grupoId])
  if (!dados) return null
  return <TripTransporte dados={dados} />
}
