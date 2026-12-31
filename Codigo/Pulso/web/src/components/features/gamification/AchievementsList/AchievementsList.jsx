import { useCallback, useEffect, useRef, useState } from 'react'
import { Trophy } from 'lucide-react'
import { AchievementCard } from '../AchievementCard/AchievementCard.jsx'
import { GamificationBlock, BlocoVazio } from '../GamificationBlock.jsx'
import { desbloqueadasRecentes, proximasConquistas } from '@/utils/gamification/achievementsView.js'
import { useReducedMotion } from '@/design-system/hooks/useReducedMotion.js'

const MAX_POR_FAIXA = 14
const MINIMO_NA_FAIXA = 8
const VELOCIDADE = 28 // px por segundo
const RETOMAR_APOS = 4000 // ms sem mexer
const LIMIAR_ARRASTE = 5

/** Repete a lista até a faixa ter itens suficientes para o loop não ficar com buraco. */
const preencher = (lista) => {
  if (!lista.length) return []
  const copia = []
  while (copia.length < MINIMO_NA_FAIXA) copia.push(...lista)
  return copia
}

/**
 * Faixa em loop que rola sozinha. Qualquer rolagem do usuário (roda/trackpad na horizontal, toque,
 * arrastar com o mouse, barra de rolagem ou teclado) para a animação e devolve o controle; depois de
 * alguns segundos parado, o loop continua de onde ele deixou. Pausa também no hover e no foco.
 */
function Faixa({ itens, sentido, rotulo, onSelecionar, reduzido }) {
  const ref = useRef(null)
  const parado = useRef(false)
  const posicao = useRef(null)
  const definido = useRef(0)
  const timer = useRef(null)
  const arraste = useRef(null)
  const ignorarClique = useRef(false)
  const [manual, setManual] = useState(false)

  const assumir = useCallback(() => {
    setManual(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setManual(false), RETOMAR_APOS)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    const el = ref.current
    if (reduzido || manual || !el || typeof window.requestAnimationFrame !== 'function') return undefined
    const direcao = sentido === 'direita' ? -1 : 1
    let quadro = 0
    let anterior = null

    const passo = (agora) => {
      const periodo = el.scrollWidth / 2
      if (periodo > el.clientWidth) {
        if (posicao.current === null) posicao.current = direcao < 0 ? periodo : 0
        if (anterior !== null && !parado.current) {
          const dt = Math.min(64, agora - anterior) / 1000
          let pos = posicao.current + direcao * VELOCIDADE * dt
          if (pos >= periodo) pos -= periodo
          if (pos <= 0) pos += periodo
          posicao.current = pos
          el.scrollLeft = pos
          definido.current = el.scrollLeft
        }
      }
      anterior = agora
      quadro = window.requestAnimationFrame(passo)
    }

    posicao.current = posicao.current === null ? null : el.scrollLeft
    definido.current = el.scrollLeft
    quadro = window.requestAnimationFrame(passo)
    return () => window.cancelAnimationFrame(quadro)
  }, [reduzido, manual, sentido])

  const aoRolar = () => {
    const el = ref.current
    if (!el || reduzido) return
    // rolagem que não veio do loop = o usuário assumiu
    if (Math.abs(el.scrollLeft - definido.current) > 2) {
      posicao.current = el.scrollLeft
      definido.current = el.scrollLeft
      assumir()
    }
  }

  const aoRoda = (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) assumir()
  }

  const aoApertar = (e) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return
    // clique na barra de rolagem: deixa o navegador rolar
    if (e.nativeEvent.offsetY > el.clientHeight) {
      assumir()
      return
    }
    arraste.current = { x: e.clientX, inicio: el.scrollLeft, moveu: false }
    const mover = (ev) => {
      const a = arraste.current
      if (!a) return
      const dx = ev.clientX - a.x
      if (!a.moveu && Math.abs(dx) < LIMIAR_ARRASTE) return
      a.moveu = true
      el.scrollLeft = a.inicio - dx
      posicao.current = el.scrollLeft
      definido.current = el.scrollLeft
      assumir()
    }
    const soltar = () => {
      ignorarClique.current = Boolean(arraste.current?.moveu)
      arraste.current = null
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerup', soltar)
    }
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', soltar)
  }

  const aoClicar = (e) => {
    if (ignorarClique.current) {
      e.preventDefault()
      e.stopPropagation()
      ignorarClique.current = false
    }
  }

  if (!itens.length) return null

  // só a 1ª volta é lida por leitores de tela e entra no Tab; repetições e a cópia do loop são decorativas
  const cheia = reduzido ? itens : preencher(itens)
  const pista = cheia.map((c, i) => ({ c, chave: `${c.codigo}-${i}`, decorativo: i >= itens.length }))
  if (!reduzido) pista.push(...cheia.map((c, i) => ({ c, chave: `copia-${c.codigo}-${i}`, decorativo: true })))

  return (
    <div
      ref={ref}
      className="ach-faixa"
      data-sentido={sentido}
      data-manual={manual || undefined}
      onScroll={aoRolar}
      onWheel={aoRoda}
      onTouchStart={assumir}
      onPointerDown={aoApertar}
      onClickCapture={aoClicar}
      onMouseEnter={() => (parado.current = true)}
      onMouseLeave={() => (parado.current = false)}
      onFocus={() => (parado.current = true)}
      onBlur={() => (parado.current = false)}
    >
      <ul className="ach-faixa__trilho" aria-label={rotulo}>
        {pista.map(({ c, chave, decorativo }) => (
          <li key={chave} aria-hidden={decorativo || undefined}>
            <AchievementCard conquista={c} onClick={onSelecionar} decorativo={decorativo} layout="faixa" />
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Vitrine: duas faixas em loop, em sentidos opostos — a de cima com as desbloqueadas e a de baixo com
 * as próximas. Rolar à mão para o loop; com movimento reduzido as faixas ficam paradas e roláveis.
 */
export function AchievementsList({ catalogo, loading, error, onRetry, onSelecionar, onVerTodas, className }) {
  const reduzido = useReducedMotion()
  const desbloqueadas = desbloqueadasRecentes(catalogo ?? []).slice(0, MAX_POR_FAIXA)
  const proximas = proximasConquistas(catalogo ?? []).slice(0, MAX_POR_FAIXA)
  const vazio = !desbloqueadas.length && !proximas.length

  return (
    <GamificationBlock
      title="Vitrine de conquistas"
      subtitle="As suas e as próximas a desbloquear · role para explorar"
      icon={<Trophy size={18} />}
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={className}
      actions={
        onVerTodas ? (
          <button type="button" className="ach-link" onClick={onVerTodas}>
            Ver todas
          </button>
        ) : null
      }
      empty={
        vazio ? (
          <BlocoVazio icone={<Trophy size={20} />}>
            As conquistas aparecem aqui assim que o catálogo carregar.
          </BlocoVazio>
        ) : null
      }
    >
      <div className="ach-vitrine">
        {desbloqueadas.length ? (
          <Faixa
            itens={desbloqueadas}
            sentido="esquerda"
            rotulo="Conquistas desbloqueadas"
            onSelecionar={onSelecionar}
            reduzido={reduzido}
          />
        ) : (
          <p className="ach-vitrine__aviso">Você ainda não desbloqueou conquistas. Veja as primeiras abaixo.</p>
        )}
        <Faixa
          itens={proximas}
          sentido="direita"
          rotulo="Próximas conquistas"
          onSelecionar={onSelecionar}
          reduzido={reduzido}
        />
      </div>
    </GamificationBlock>
  )
}
