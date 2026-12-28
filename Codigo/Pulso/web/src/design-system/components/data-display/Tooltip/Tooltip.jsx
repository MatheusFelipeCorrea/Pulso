import { useState, useRef, cloneElement, isValidElement, useEffect, useLayoutEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../../utils/cn.js'
import { tooltipWrapperVariants } from './Tooltip.styles.jsx'

// Visual em design-system/styles/components.css (.ds-tooltip), compartilhado pelos tooltips do app.
const FLOATING_TOOLTIP_CLASS = 'ds-tooltip'
const GAP = 8
const MARGIN = 8

function mergeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (typeof ref === 'function') ref(node)
      else if (ref != null) ref.current = node
    })
  }
}

function oppositePosition(position) {
  if (position === 'bottom') return 'top'
  if (position === 'left') return 'right'
  if (position === 'right') return 'left'
  return 'bottom'
}

function spaceFor(rect, position) {
  if (position === 'bottom') return window.innerHeight - rect.bottom - MARGIN
  if (position === 'left') return rect.left - MARGIN
  if (position === 'right') return window.innerWidth - rect.right - MARGIN
  return rect.top - MARGIN
}

function neededFor(tip, position) {
  if (position === 'left' || position === 'right') return tip.width + GAP
  return tip.height + GAP
}

function choosePosition(rect, tip, preferred) {
  if (spaceFor(rect, preferred) >= neededFor(tip, preferred)) return preferred
  const opposite = oppositePosition(preferred)
  if (spaceFor(rect, opposite) >= neededFor(tip, opposite)) return opposite
  return preferred
}

function unclampedBox(rect, tip, position) {
  if (position === 'bottom') {
    return {
      top: rect.bottom + GAP,
      left: rect.left + rect.width / 2 - tip.width / 2,
    }
  }
  if (position === 'left') {
    return {
      top: rect.top + rect.height / 2 - tip.height / 2,
      left: rect.left - GAP - tip.width,
    }
  }
  if (position === 'right') {
    return {
      top: rect.top + rect.height / 2 - tip.height / 2,
      left: rect.right + GAP,
    }
  }
  return {
    top: rect.top - GAP - tip.height,
    left: rect.left + rect.width / 2 - tip.width / 2,
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(min, value), Math.max(min, max))
}

/** Mantém o balão na viewport e aponta a seta para o gatilho. */
function placeTooltip(rect, preferred, tip) {
  const position = choosePosition(rect, tip, preferred)
  const box = unclampedBox(rect, tip, position)
  const left = clamp(box.left, MARGIN, window.innerWidth - MARGIN - tip.width)
  const top = clamp(box.top, MARGIN, window.innerHeight - MARGIN - tip.height)
  const arrowX = clamp(rect.left + rect.width / 2 - left, 10, tip.width - 10)
  const arrowY = clamp(rect.top + rect.height / 2 - top, 10, tip.height - 10)
  return { top, left, position, arrowX, arrowY }
}

/**
 * Tooltip - Dica contextual
 *
 * Renderiza o conteúdo em portal (document.body) para não ser cortado
 * por containers com overflow:hidden.
 *
 * `bare`: não cria o span de embrulho (o filho precisa aceitar ref e eventos) — útil quando
 * o embrulho quebraria o layout (flex/grid, células de tabela, texto truncado).
 * Filho `disabled` ganha o embrulho mesmo em `bare`, porque botão desabilitado não recebe hover.
 */
export const Tooltip = ({
  children,
  content,
  position = 'top',
  disabled = false,
  delay = 200,
  fullWidth = false,
  className,
  wrapperClassName,
  bare = false,
}) => {
  const [visible, setVisible] = useState(false)
  const [anchor, setAnchor] = useState(null)
  const [placed, setPlaced] = useState(null)
  const timeoutRef = useRef(null)
  const triggerRef = useRef(null)
  const tooltipRef = useRef(null)

  const updateAnchor = useCallback(() => {
    if (!triggerRef.current) return
    setAnchor(triggerRef.current.getBoundingClientRect())
  }, [])

  const showTooltip = useCallback(() => {
    if (disabled || !content) return
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      updateAnchor()
      setVisible(true)
    }, delay)
  }, [disabled, content, delay, updateAnchor])

  const hideTooltip = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setVisible(false)
    setAnchor(null)
    setPlaced(null)
  }, [])

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  useEffect(() => {
    if (!visible) return undefined

    const handleReposition = () => updateAnchor()
    window.addEventListener('scroll', handleReposition, true)
    window.addEventListener('resize', handleReposition)

    return () => {
      window.removeEventListener('scroll', handleReposition, true)
      window.removeEventListener('resize', handleReposition)
    }
  }, [visible, updateAnchor])

  useLayoutEffect(() => {
    if (!visible || !anchor || !tooltipRef.current) return
    setPlaced(placeTooltip(anchor, position, tooltipRef.current.getBoundingClientRect()))
  }, [visible, anchor, position, content])

  if (!isValidElement(children)) {
    console.warn('Tooltip: children deve ser um elemento React válido')
    return children
  }

  const filhoDesabilitado = Boolean(children.props.disabled)
  const usarBare = bare && !filhoDesabilitado

  // eslint-disable-next-line react-hooks/refs -- repassa a ref do filho ao clonar o elemento; não lê .current no render
  const childWithHandlers = cloneElement(children, {
    // eslint-disable-next-line react-hooks/refs -- repassa a ref do filho ao clonar o elemento; não lê .current no render
    ref: mergeRefs(triggerRef, children.props.ref),
    onMouseEnter: (e) => {
      showTooltip()
      children.props.onMouseEnter?.(e)
    },
    onMouseLeave: (e) => {
      hideTooltip()
      children.props.onMouseLeave?.(e)
    },
    onFocus: (e) => {
      showTooltip()
      children.props.onFocus?.(e)
    },
    onBlur: (e) => {
      hideTooltip()
      children.props.onBlur?.(e)
    },
    onMouseDown: (e) => {
      hideTooltip()
      children.props.onMouseDown?.(e)
    },
  })

  return (
    <>
      {usarBare ? (
        childWithHandlers
      ) : (
        <span
          className={cn(tooltipWrapperVariants({ fullWidth }), wrapperClassName)}
          onMouseEnter={showTooltip}
          onMouseLeave={hideTooltip}
          onFocus={showTooltip}
          onBlur={hideTooltip}
          onMouseDown={hideTooltip}
        >
          {childWithHandlers}
        </span>
      )}

      {visible && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={tooltipRef}
              role="tooltip"
              data-position={placed?.position ?? position}
              className={cn(FLOATING_TOOLTIP_CLASS, className)}
              style={{
                top: placed?.top ?? 0,
                left: placed?.left ?? 0,
                visibility: placed ? 'visible' : 'hidden',
                '--ds-tooltip-arrow-x': placed ? `${placed.arrowX - 4}px` : undefined,
                '--ds-tooltip-arrow-y': placed ? `${placed.arrowY - 4}px` : undefined,
              }}
            >
              {content}
            </div>,
            document.body
          )
        : null}
    </>
  )
}

Tooltip.displayName = 'Tooltip'
