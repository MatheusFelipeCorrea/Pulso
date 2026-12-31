import { Check } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { cn } from '@/design-system/utils/cn.js'
import { aparenciaDoAviso, quandoFoi } from './avisos.js'

/** Um aviso, no sino (`curto`) ou na página. Aberto pela ação ou marcado como lido no botão. */
export function Aviso({ aviso, curto = false, onAbrir, onLer, lendo }) {
  const { icone: Icone, cor, titulo, acao } = aparenciaDoAviso(aviso.type)
  const nome = aviso.title || titulo
  return (
    <li className={cn('aviso', curto && 'aviso--curto', aviso.read && 'aviso--lido')}>
      <Tile cor={cor} estilo={aviso.read ? 'suave' : 'cheio'} tamanho={curto ? 38 : 44}>
        <Icone size={curto ? 18 : 21} />
      </Tile>
      <div className="aviso__texto">
        <strong>
          {aviso.read ? null : <span className="sr-only">Não lido: </span>}
          {nome}
        </strong>
        {aviso.description ? <p>{aviso.description}</p> : null}
        <time dateTime={new Date(aviso.timestamp).toISOString()}>{quandoFoi(aviso.timestamp)}</time>
      </div>
      <span className="aviso__acoes">
        <Button variant="secondary" size="sm" aria-label={`${acao}: ${nome}`} onClick={() => onAbrir?.(aviso)}>
          {acao}
        </Button>
        {aviso.read ? null : (
          <Tooltip content="Marcar como lido" position="left" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Marcar como lido: ${nome}`}
              icon={<Check size={18} />}
              disabled={lendo}
              onClick={() => onLer?.(aviso.id)}
            />
          </Tooltip>
        )}
      </span>
    </li>
  )
}
