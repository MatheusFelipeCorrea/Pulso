import { getTripDestinationImage } from '@/utils/tripDestinationImages.js'
import { repairWikiThumbUrl } from '@/utils/tripWikipediaImage.js'

/** URL final exibida no card/header do grupo. */
export function getGrupoImagemExibicao(grupo) {
  if (grupo?.imagemExibicao) return repairWikiThumbUrl(grupo.imagemExibicao)
  if (grupo?.urlImagem) return grupo.urlImagem

  const cover = getTripDestinationImage(
    grupo?.viagem?.destino,
    grupo?.viagem?.moeda,
    grupo?.viagem?.destinoMeta
  )
  return cover ?? null
}
