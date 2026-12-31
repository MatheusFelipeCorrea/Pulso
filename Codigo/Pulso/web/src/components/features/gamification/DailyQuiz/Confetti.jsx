import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/design-system/hooks/useReducedMotion.js'

const CORES = ['#7C3AED', '#A78BFA', '#10B981', '#F59E0B', '#EC4899', '#0EA5E9']
const PECAS = 90
const DURACAO_MS = 2600

/** Confete leve em canvas (sem dependência). Não renderiza nada com movimento reduzido. */
export function Confetti() {
  const canvasRef = useRef(null)
  const reduzido = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (reduzido || !canvas) return undefined
    const ctx = canvas.getContext?.('2d')
    if (!ctx) return undefined

    const { width, height } = canvas.getBoundingClientRect()
    canvas.width = width
    canvas.height = height

    const pecas = Array.from({ length: PECAS }, () => ({
      x: width / 2 + (Math.random() - 0.5) * 80,
      y: height * 0.35,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 9 - 3,
      tamanho: 5 + Math.random() * 5,
      giro: Math.random() * Math.PI,
      vgiro: (Math.random() - 0.5) * 0.4,
      cor: CORES[Math.floor(Math.random() * CORES.length)],
    }))

    let quadro
    const inicio = performance.now()
    const desenhar = (agora) => {
      const t = agora - inicio
      ctx.clearRect(0, 0, width, height)
      const opacidade = Math.max(0, 1 - Math.max(0, t - DURACAO_MS * 0.6) / (DURACAO_MS * 0.4))
      ctx.globalAlpha = opacidade
      for (const p of pecas) {
        p.vy += 0.22
        p.x += p.vx
        p.y += p.vy
        p.giro += p.vgiro
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.giro)
        ctx.fillStyle = p.cor
        ctx.fillRect(-p.tamanho / 2, -p.tamanho / 4, p.tamanho, p.tamanho / 2)
        ctx.restore()
      }
      if (t < DURACAO_MS) quadro = requestAnimationFrame(desenhar)
      else ctx.clearRect(0, 0, width, height)
    }
    quadro = requestAnimationFrame(desenhar)
    return () => cancelAnimationFrame(quadro)
  }, [reduzido])

  if (reduzido) return null
  return <canvas ref={canvasRef} className="pulso-quiz__confete" aria-hidden="true" data-testid="quiz-confete" />
}

export default Confetti
