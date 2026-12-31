import { useId, useState } from 'react'
import { cn } from '@/design-system/utils/cn.js'

const TECLAS = { ArrowRight: 1, ArrowLeft: -1 }

/** Dia, mês ou item em foco: mouse, toque e setas andam igual, e o texto muda junto. */
function usePontoVisto(total, inicial) {
  const [visto, setVisto] = useState(null)
  const indice = visto ?? inicial
  return {
    indice,
    ver: setVisto,
    props: {
      role: 'group',
      tabIndex: 0,
      onMouseLeave: () => setVisto(null),
      onBlur: () => setVisto(null),
      onKeyDown: (e) => {
        const passo = TECLAS[e.key]
        if (e.key === 'Escape') setVisto(null)
        if (!passo) return
        e.preventDefault()
        setVisto(Math.min(total - 1, Math.max(0, (indice ?? (passo > 0 ? -1 : total)) + passo)))
      },
    },
  }
}

/**
 * Colunas por mês (ou por item), com valores negativos descendo da linha do zero.
 * @param {Array<{id, nome, fala, barras: Array<{valor, cor}>, fraca?, texto?}>} itens
 *   `fala` é a frase do item, que aparece em cima e o leitor de tela lê.
 */
export function Colunas({ itens = [], rotulo, altura = 210, inicial, className }) {
  const { indice, ver, props } = usePontoVisto(itens.length, inicial ?? itens.length - 1)
  const valores = itens.flatMap((i) => i.barras.map((b) => b.valor))
  const cima = Math.max(0, ...valores)
  const baixo = Math.max(0, ...valores.map((v) => -v))
  const soma = cima + baixo || 1
  const parteCima = (cima / soma) * 100
  return (
    <div className={cn('colunas', className)}>
      <p className="colunas__fala" aria-live="polite">
        {itens[indice]?.fala}
      </p>
      <div
        className="colunas__area"
        aria-label={`${rotulo}. Use as setas para ver cada um. ${itens.map((i) => i.fala).join('; ')}`}
        style={{ height: altura, '--zero': `${parteCima}%` }}
        {...props}
      >
        {itens.map((item, i) => (
          <span
            key={item.id}
            className={cn(
              'colunas__item',
              i === indice && 'colunas__item--visto',
              item.fraca && 'colunas__item--fraca'
            )}
            onMouseEnter={() => ver(i)}
            onClick={() => ver(i)}
          >
            <span className="colunas__barras">
              {item.barras.map((b, j) => {
                const h = (Math.abs(b.valor) / soma) * 100
                return (
                  <i
                    key={j}
                    style={{
                      background: b.cor,
                      height: b.valor ? `max(${h}%, 4px)` : 0,
                      [b.valor < 0 ? 'top' : 'bottom']: b.valor < 0 ? 'var(--zero)' : 'calc(100% - var(--zero))',
                      left: `${(j / item.barras.length) * 100}%`,
                      width: `calc(${100 / item.barras.length}% - 3px)`,
                    }}
                  />
                )
              })}
            </span>
            <small>{item.nome}</small>
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * Linha de um valor no tempo, com a área embaixo. Mostra um ponto só, o que está em foco.
 * @param {Array<{id, valor, fala}>} pontos
 */
export function Traco({
  pontos = [],
  rotulo,
  cor = 'var(--ds-color-primary)',
  altura = 120,
  minimo,
  maximo,
  className,
}) {
  const id = useId()
  const { indice, ver, props } = usePontoVisto(pontos.length, pontos.length - 1)
  if (pontos.length < 2) return null
  const valores = pontos.map((p) => p.valor)
  const min = minimo ?? Math.min(...valores)
  const max = maximo ?? Math.max(...valores)
  const x = (i) => (i / (pontos.length - 1)) * 100
  const y = (v) => (max === min ? 50 : 92 - ((v - min) / (max - min)) * 84)
  const linha = pontos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(p.valor).toFixed(2)}`).join('')
  const ponto = pontos[indice]
  return (
    <div className={cn('traco', className)} style={{ '--cor': cor }}>
      <p className="colunas__fala" aria-live="polite">
        {ponto?.fala}
      </p>
      <div
        className="traco__area"
        style={{ height: altura }}
        aria-label={`${rotulo}. Use as setas para ver cada ponto. ${pontos.map((p) => p.fala).join('; ')}`}
        {...props}
        onMouseMove={(e) => {
          const caixa = e.currentTarget.getBoundingClientRect()
          ver(Math.round(((e.clientX - caixa.left) / caixa.width) * (pontos.length - 1)))
        }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--cor)" stopOpacity="0.28" />
              <stop offset="1" stopColor="var(--cor)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={`${linha}L100 100L0 100Z`} fill={`url(#${id})`} />
          <path d={linha} className="traco__linha" />
        </svg>
        {ponto ? <i style={{ left: `${x(indice)}%`, top: `${y(ponto.valor)}%` }} /> : null}
      </div>
    </div>
  )
}

/** Barras deitadas em lista, para comparar partes. O valor vai escrito, então a barra é só apoio. */
export function BarrasDeitadas({ itens = [], rotulo }) {
  const maior = Math.max(1, ...itens.map((i) => i.valor))
  return (
    <ul className="deitadas" aria-label={rotulo}>
      {itens.map((i) => (
        <li key={i.id}>
          {i.icone}
          <span className="deitadas__texto">
            <span>
              <b>{i.nome}</b>
              <strong>{i.texto}</strong>
            </span>
            <i aria-hidden="true">
              <i style={{ width: i.valor > 0 ? `max(${(i.valor / maior) * 100}%, 6px)` : 0, background: i.cor }} />
            </i>
            {i.apoio ? <small>{i.apoio}</small> : null}
          </span>
        </li>
      ))}
    </ul>
  )
}
