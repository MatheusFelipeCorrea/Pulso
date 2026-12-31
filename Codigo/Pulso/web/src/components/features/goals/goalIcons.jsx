import { escolherCena } from '@/components/illustrations/cenas.js'
import { corDoItem } from '@/components/tela/cores.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { getGoalIcon } from '@/utils/goalIconRules.js'

/** Paisagem e cor de uma meta, tiradas do nome. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura usada junto do ícone
export const aparenciaDaMeta = (meta) => ({
  cena: escolherCena(meta?.nome) ?? 'reserva',
  cor: corDoItem(meta?.id ?? meta?.nome),
})

/** Só o ícone que combina com o nome. */
export function DesenhoDaMeta({ nome, size = 20 }) {
  const Icone = getGoalIcon(nome)
  // eslint-disable-next-line react-hooks/static-components -- vem de um mapa fixo, não é criado a cada desenho
  return <Icone size={size} />
}

export function GoalIcon({ nome, id, tamanho = 40, estilo }) {
  return (
    <Tile cor={corDoItem(id ?? nome)} tamanho={tamanho} estilo={estilo}>
      <DesenhoDaMeta nome={nome} size={Math.round(tamanho * 0.48)} />
    </Tile>
  )
}
