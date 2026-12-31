import { escolherCena } from '@/components/illustrations/cenas.js'
import { cenaDoDestino } from '@/components/features/trips/usePaisagem.js'
import { limparNomeGrupoMembro } from '@/utils/groupFormat.js'
import { getGrupoImagemExibicao } from '@/utils/groupImage.js'

/** Foto escolhida pelo grupo; sem ela, a paisagem da viagem ou do nome; por último a foto do destino. */
export function aparenciaDoGrupo(grupo) {
  const cena = (grupo?.viagem ? cenaDoDestino(grupo.viagem) : null) ?? escolherCena(grupo?.nome)
  const foto = grupo?.urlImagem ?? (cena ? null : getGrupoImagemExibicao(grupo))
  return { cena: cena ?? 'balao', foto }
}

export const nomeNoGrupo = (membro) => (membro?.souEu ? 'Você' : limparNomeGrupoMembro(membro?.nome) || 'Alguém')

export const quantasPessoas = (n) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`
