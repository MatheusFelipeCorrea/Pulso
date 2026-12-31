import { cn } from '@/design-system/utils/cn.js'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { corCheia } from './cores.js'

/**
 * Cartão grande com paisagem em cima e cor embaixo: meta, compra e viagem.
 * @param {string} [cena] - id da cena; com `foto`, a foto entra no lugar
 * @param {number} [parte] - 0 a 100: o que falta da paisagem fica sem cor
 * @param {React.ReactNode} [selo] - texto curto no canto, como "43%"
 * @param {boolean} [claro] - corpo na cor do cartão, sem fundo colorido
 * @param {string} [aviso] - frase curta sobre o desenho, no alto à esquerda
 * @param {React.ReactNode} [canto] - ação no alto do desenho
 */
export function Cartaz({
  as: Tag = 'article',
  cena,
  foto,
  onFotoErro,
  claro = false,
  aviso,
  cor = 'roxo',
  parte = 100,
  icone,
  nome,
  selo,
  canto,
  rodape,
  children,
  className,
  ...rest
}) {
  const falta = Math.min(100, Math.max(0, 100 - parte))
  return (
    <Tag className={cn('cartaz', claro && 'cartaz--claro', className)} style={{ '--cor': corCheia(cor) }} {...rest}>
      <div className="cartaz__cena">
        {foto ? (
          <img src={foto} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={onFotoErro} />
        ) : (
          <Cena id={cena} />
        )}
        {falta > 0 ? <i style={{ width: `${falta}%` }} aria-hidden="true" /> : null}
        {aviso ? <span className="cartaz__aviso">{aviso}</span> : null}
        {canto ? <div className="cartaz__canto">{canto}</div> : null}
      </div>
      <div className="cartaz__corpo">
        <header className="cartaz__topo">
          {icone ? (
            <Tile cor="roxo" estilo="claro" tamanho={36}>
              {icone}
            </Tile>
          ) : null}
          <h3>{nome}</h3>
          {selo ? <span className="cartaz__selo">{selo}</span> : null}
        </header>
        {children}
        {rodape ? <footer className="cartaz__rodape">{rodape}</footer> : null}
      </div>
    </Tag>
  )
}
