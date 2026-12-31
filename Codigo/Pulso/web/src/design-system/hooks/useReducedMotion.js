import { useSyncExternalStore } from 'react'

const CONSULTA = '(prefers-reduced-motion: reduce)'

const consultar = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA) : null

/** A pessoa pediu menos movimento no aparelho? Para usar fora de componente. */
export const prefereMenosMovimento = () => Boolean(consultar()?.matches)

/** `behavior` das rolagens feitas por código: o CSS não alcança `scrollTo` e `scrollIntoView`. */
export const comportamentoDaRolagem = () => (prefereMenosMovimento() ? 'auto' : 'smooth')

const assinar = (avisar) => {
  const consulta = consultar()
  if (!consulta) return () => {}
  if (consulta.addEventListener) {
    consulta.addEventListener('change', avisar)
    return () => consulta.removeEventListener('change', avisar)
  }
  // Safari anterior ao 14
  consulta.addListener?.(avisar)
  return () => consulta.removeListener?.(avisar)
}

/** Hook único de movimento reduzido: acompanha a mudança com o Pulso aberto. */
export const useReducedMotion = () => useSyncExternalStore(assinar, prefereMenosMovimento, () => false)
