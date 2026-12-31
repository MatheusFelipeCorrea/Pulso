import { useEffect, useRef, useState } from 'react'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { cn } from '../../../utils/cn.js'

const TIPOS = {
  success: { icone: CheckCircle, titulo: 'Pronto' },
  error: { icone: XCircle, titulo: 'Algo deu errado' },
  warning: { icone: AlertTriangle, titulo: 'Atenção' },
  info: { icone: Info, titulo: 'Aviso' },
}

const SAIDA_MS = 200

/**
 * Aviso com ícone, texto e uma ação opcional ("Desfazer").
 * O tempo para enquanto o mouse ou o foco está em cima, para dar tempo de ler e agir.
 */
export const Toast = ({
  id,
  type = 'info',
  title,
  message,
  icon: IconeProprio,
  action,
  duration = 4000,
  onClose,
  className,
}) => {
  const [saindo, setSaindo] = useState(false)
  const [pausado, setPausado] = useState(false)
  const restante = useRef(duration)
  const { icone, titulo } = TIPOS[type] ?? TIPOS.info
  const Icone = IconeProprio ?? icone

  useEffect(() => {
    if (saindo) {
      const fim = setTimeout(() => onClose?.(id), SAIDA_MS)
      return () => clearTimeout(fim)
    }
    if (pausado) return undefined
    const inicio = Date.now()
    const tempo = setTimeout(() => setSaindo(true), restante.current)
    return () => {
      clearTimeout(tempo)
      restante.current = Math.max(600, restante.current - (Date.now() - inicio))
    }
  }, [saindo, pausado, id, onClose])

  const pausar = () => setPausado(true)
  const continuar = (e) => {
    // sair da janela manda `window` aqui, que não é um elemento
    const para = e.relatedTarget
    if (!(para instanceof Node) || !e.currentTarget.contains(para)) setPausado(false)
  }

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={cn(
        'ds-toast',
        `ds-toast--${type}`,
        pausado && 'ds-toast--pausado',
        saindo ? 'animate-toast-exit' : 'animate-toast-enter',
        className
      )}
      onMouseEnter={pausar}
      onMouseLeave={continuar}
      onFocus={pausar}
      onBlur={continuar}
    >
      <span className="ds-toast__icon" aria-hidden="true">
        <Icone size={21} strokeWidth={2.2} />
      </span>
      <div className="ds-toast__content">
        <p className="ds-toast__title">{title || titulo}</p>
        {message ? <p className="ds-toast__message">{message}</p> : null}
      </div>
      {action ? (
        <button
          type="button"
          className="ds-toast__action"
          onClick={() => {
            action.onClick?.()
            setSaindo(true)
          }}
        >
          {action.label}
        </button>
      ) : null}
      <button type="button" className="ds-toast__close" onClick={() => setSaindo(true)} aria-label="Fechar aviso">
        <X size={18} strokeWidth={2.2} aria-hidden="true" />
      </button>
      <svg className="ds-toast__pulse" viewBox="0 0 400 20" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path
          pathLength="1"
          d="M4 11H150l9-7 11 14 13-17 11 10H396"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          style={{ animationDuration: `${duration}ms` }}
        />
      </svg>
    </div>
  )
}

Toast.displayName = 'Toast'
