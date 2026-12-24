import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

const prefereMovimentoReduzido = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches

/** true quando o usuário pediu menos animação (também desliga confete, tremida e slides). */
export function useReducedMotion() {
  const [reduzido, setReduzido] = useState(prefereMovimentoReduzido)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const consulta = window.matchMedia(QUERY)
    const aoMudar = (e) => setReduzido(e.matches)
    consulta.addEventListener?.('change', aoMudar)
    return () => consulta.removeEventListener?.('change', aoMudar)
  }, [])

  return reduzido
}

/** Sobe de 0 até `alvo` em `duracao` ms; com movimento reduzido mostra o valor final direto. */
export function useContadorAnimado(alvo, { duracao = 900, ativo = true } = {}) {
  const reduzido = useReducedMotion()
  const [valor, setValor] = useState(0)

  useEffect(() => {
    if (!ativo || reduzido || !(alvo > 0)) return undefined
    let quadro
    let inicio
    const passo = (agora) => {
      // a origem é o 1º quadro (evita descompasso entre performance.now e o timestamp do rAF)
      if (inicio === undefined) inicio = agora
      const t = Math.min(1, Math.max(0, (agora - inicio) / duracao))
      setValor(Math.round(alvo * (1 - (1 - t) ** 3)))
      if (t < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [alvo, duracao, ativo, reduzido])

  return ativo && !reduzido ? valor : alvo
}
