import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Quadro } from '@/components/tela/Tela.jsx'

/** Um assunto com as linhas dele. */
export function Grupo({ titulo, texto, children }) {
  return (
    <Quadro titulo={titulo} texto={texto} className="ajustes">
      <div>{children}</div>
    </Quadro>
  )
}

/** "Texto à esquerda, controle à direita". */
export function Linha({ icone: Icone, cor, titulo, descricao, children }) {
  return (
    <div className="ajuste">
      {Icone ? (
        <Tile cor={cor}>
          <Icone size={19} />
        </Tile>
      ) : null}
      <div className="ajuste__texto">
        <strong>{titulo}</strong>
        {descricao ? <span>{descricao}</span> : null}
      </div>
      {children}
    </div>
  )
}

/** Enquanto carrega, ou quando a busca falha. */
export function Espera({ erro, onRetry }) {
  if (!erro) return <Skeleton variant="card" height={220} />
  return (
    <div className="ds-card ajustes-erro" role="alert">
      <p>{erro}</p>
      <Button variant="secondary" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  )
}
