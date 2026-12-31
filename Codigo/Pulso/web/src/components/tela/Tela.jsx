import { cn } from '@/design-system/utils/cn.js'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'

/** Moldura de toda tela logada: título, ações e o conteúdo com o mesmo espaço. */
export function Tela({ titulo, texto, acoes, humor, children, className, ...resto }) {
  return (
    <div className={cn('tela', className)} {...resto}>
      <header className="tela__topo">
        <div className="tela__titulo">
          <h1>{titulo}</h1>
          {humor ? <Pulsinho humor={humor} tamanho={54} /> : null}
          {texto ? <div className="tela__texto">{texto}</div> : null}
        </div>
        {acoes ? <div className="tela__acoes">{acoes}</div> : null}
      </header>
      {children}
    </div>
  )
}

/** Quadro branco com título e um link ou botão à direita. */
export function Quadro({ titulo, texto, acao, children, className, as: Tag = 'section', ...resto }) {
  return (
    <Tag className={cn('ds-card quadro', className)} {...resto}>
      {titulo ? (
        <header className="quadro__topo">
          <div>
            <h2>{titulo}</h2>
            {texto ? <p>{texto}</p> : null}
          </div>
          {acao}
        </header>
      ) : null}
      {children}
    </Tag>
  )
}
