import { useEffect, useState } from 'react'
import { escolherCena } from '@/components/illustrations/cenas.js'
import {
  getTripDestinationImage,
  resolveTripDestinationImage,
  TRIP_FALLBACK_IMAGE,
} from '@/utils/tripDestinationImages.js'
import { repairWikiThumbUrl } from '@/utils/tripWikipediaImage.js'

const LUGARES = ['br', 'mu', 'na']

export const cenaDoDestino = (viagem) => {
  const daCidade = escolherCena(viagem?.destinoMeta?.label ?? viagem?.destino, LUGARES)
  const pais = viagem?.destinoMeta?.countryName ?? viagem?.destino
  // cidade brasileira sem desenho não vira Brasília: fica a foto do lugar
  return daCidade ?? (/^bra[sz]il$/i.test(pais ?? '') ? null : escolherCena(pais, LUGARES))
}

/** Paisagem desenhada quando existe uma do lugar; senão uma foto dele, e na falta o desenho de estrada. */
export function usePaisagem(viagem) {
  const cena = cenaDoDestino(viagem)
  const [foto, setFoto] = useState(null)
  const { destino, moeda, destinoMeta } = viagem ?? {}
  const chave = `${destino}|${moeda}|${destinoMeta?.coverImageUrl ?? ''}`

  useEffect(() => {
    if (cena || !destino) return undefined
    let vale = true
    const pronta = getTripDestinationImage(destino, moeda, destinoMeta)
    Promise.resolve(pronta ? repairWikiThumbUrl(pronta) : resolveTripDestinationImage(destino, moeda, destinoMeta))
      .then((url) => vale && url && url !== TRIP_FALLBACK_IMAGE && setFoto({ chave, url }))
      .catch(() => {})
    return () => {
      vale = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `chave` resume destino, moeda e capa
  }, [cena, chave])

  return {
    cena: cena ?? 'estrada',
    foto: !cena && foto?.chave === chave ? foto.url : null,
    onFotoErro: () => setFoto(null),
  }
}
