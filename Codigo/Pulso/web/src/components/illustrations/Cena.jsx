import { useEffect, useState } from 'react'
import { buscarCena, cenaPronta } from './cenas.js'
import './illustrations.css'

/**
 * Paisagem ou objeto desenhado, para capa de meta, viagem, compra e grupo.
 * Cada cena é um arquivo à parte: só baixa a que aparece.
 */
export const Cena = ({ id, titulo, className = '', ajuste = 'xMidYMid slice' }) => {
  const [carregada, setCarregada] = useState(null)
  const cena = cenaPronta(id) ?? (carregada?.id === id ? carregada.cena : null)

  useEffect(() => {
    if (cenaPronta(id)) return undefined
    let ativo = true
    buscarCena(id)
      .then((nova) => ativo && setCarregada({ id, cena: nova }))
      .catch(() => {})
    return () => {
      ativo = false
    }
  }, [id])

  return (
    <svg
      viewBox="0 0 400 240"
      preserveAspectRatio={ajuste}
      focusable="false"
      className={`cena ${className}`.trim()}
      style={{ background: cena?.ceu ?? 'var(--ds-color-track)' }}
      {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}
    >
      {cena?.sol ? <circle {...cena.sol} /> : null}
      {cena?.camadas.map((camada) => (
        <path key={camada.d} fill="none" strokeLinecap="round" strokeLinejoin="round" {...camada} />
      ))}
    </svg>
  )
}
