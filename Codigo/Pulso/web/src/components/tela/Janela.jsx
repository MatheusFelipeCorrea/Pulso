import { cn } from '@/design-system/utils/cn.js'

/** Miolo de janela com campos em cima e botões fixos embaixo. */
export function CorpoDaJanela({ onSubmit, rodape, children, className }) {
  const Tag = onSubmit ? 'form' : 'div'
  return (
    <Tag className={cn('janela', className)} onSubmit={onSubmit} noValidate={onSubmit ? true : undefined}>
      <div className="janela__corpo">{children}</div>
      {rodape ? <footer className="janela__rodape">{rodape}</footer> : null}
    </Tag>
  )
}

/** Pergunta com as escolhas desenhadas embaixo e o erro escrito. */
export function Pergunta({ titulo, dica, erro, children, className }) {
  return (
    <div className={cn('pergunta', className)}>
      {titulo ? <span className="ds-rotulo">{titulo}</span> : null}
      {children}
      {erro ? (
        <p className="pergunta__erro" role="alert">
          {erro}
        </p>
      ) : dica ? (
        <p className="ds-dica">{dica}</p>
      ) : null}
    </div>
  )
}
