import { cn } from '@/design-system/utils/cn.js'

/** Linha de lista: ícone, nome, apoio e valor. Vira botão quando tem `onClick`. */
export function Linha({ icone, nome, apoio, valor, tom, onClick, children, className, as, ...resto }) {
  const Tag = as ?? (onClick ? 'button' : 'div')
  return (
    <Tag className={cn('linha', className)} onClick={onClick} type={Tag === 'button' ? 'button' : undefined} {...resto}>
      {icone}
      <span className="linha__texto">
        <span className="linha__nome">{nome}</span>
        {apoio ? <span className="linha__apoio">{apoio}</span> : null}
      </span>
      {valor != null ? <span className={cn('linha__valor', tom && `linha__valor--${tom}`)}>{valor}</span> : null}
      {children}
    </Tag>
  )
}
