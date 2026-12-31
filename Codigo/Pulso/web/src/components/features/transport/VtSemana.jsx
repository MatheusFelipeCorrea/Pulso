import { addDays, format, isSameDay, parseISO, startOfWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bus, Plus } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'

/** Segunda a domingo com as passagens de cada dia. */
// eslint-disable-next-line react-refresh/only-export-components -- função pura testada junto do componente
export function montarSemana(usos = [], hoje = new Date()) {
  const inicio = startOfWeek(hoje, { weekStartsOn: 1 })
  return Array.from({ length: 7 }, (_, i) => {
    const data = addDays(inicio, i)
    const passagens = usos
      .filter((u) => isSameDay(parseISO(u.data), data))
      .reduce((s, u) => s + Number(u.quantidade), 0)
    return { data, passagens, hoje: isSameDay(data, hoje), futuro: data > hoje }
  })
}

export function VtSemana({ usos, onUsar }) {
  const dias = montarSemana(usos)
  const total = dias.reduce((s, d) => s + d.passagens, 0)
  return (
    <Quadro
      titulo="Sua semana"
      texto={total ? `${total} ${total === 1 ? 'passagem' : 'passagens'} até agora` : 'Nada anotado ainda'}
    >
      <ul className="vt-semana">
        {dias.map(({ data, passagens, hoje, futuro }) => {
          const conteudo = (
            <>
              <span>{hoje ? 'hoje' : format(data, 'EEEEEE', { locale: ptBR })}</span>
              <b>{format(data, 'd')}</b>
              {passagens ? (
                <Tile cor="azul" estilo="cheio" tamanho={32}>
                  <Bus size={17} />
                </Tile>
              ) : futuro ? null : (
                <Plus size={18} aria-hidden="true" />
              )}
              <small>{passagens || ''}</small>
            </>
          )
          const fala = `${format(data, "EEEE, d 'de' MMMM", { locale: ptBR })}, ${passagens || 'nenhuma'} ${passagens === 1 ? 'passagem' : 'passagens'}`
          return (
            <li key={data.toISOString()} className={cn(hoje && 'vt-semana__hoje')}>
              {futuro ? (
                <span className="vt-semana__dia">
                  <span className="sr-only">{fala}</span>
                  <span aria-hidden="true" className="vt-semana__dentro">
                    {conteudo}
                  </span>
                </span>
              ) : (
                <button type="button" className="vt-semana__dia" onClick={() => onUsar(data)}>
                  <span className="sr-only">{fala}. Anotar uso</span>
                  <span aria-hidden="true" className="vt-semana__dentro">
                    {conteudo}
                  </span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </Quadro>
  )
}
