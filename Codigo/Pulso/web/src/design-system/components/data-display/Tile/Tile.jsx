import { cn } from '../../../utils/cn.js'

/**
 * Quadradinho de ícone na cor do módulo ou da categoria.
 * @param {string} [props.cor='roxo'] - nome de cor de módulo, ou qualquer cor CSS (cor de categoria do usuário)
 * @param {('suave'|'cheio'|'claro')} [props.estilo='suave'] - `claro` é para cima de fundo colorido
 */
export const Tile = ({ cor = 'roxo', estilo = 'suave', tamanho = 40, children, className }) => {
  const doModulo = /^[a-z]+$/.test(cor)
  const valor = doModulo ? `var(--ds-mod-${cor}${estilo === 'cheio' ? '-solid' : ''})` : estilo === 'cheio' ? cor : `color-mix(in srgb, ${cor} 76%, var(--ds-color-text))`
  return (
    <span
      aria-hidden="true"
      className={cn('ds-tile', estilo !== 'suave' && `ds-tile--${estilo}`, className)}
      style={{ '--cor': valor, width: tamanho, height: tamanho, borderRadius: Math.round(tamanho * 0.3) }}
    >
      {children}
    </span>
  )
}
