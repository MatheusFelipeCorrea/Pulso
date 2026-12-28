import { useLayoutEffect, useRef, useState } from 'react'
import { Tooltip } from '../Tooltip/Tooltip.jsx'

/**
 * TruncatedText — texto com reticências que mostra o conteúdo completo no Tooltip do DS
 * só quando está cortado. Substitui o `title` nativo. A truncagem (ellipsis) fica no CSS
 * da `className`; o componente não altera o layout.
 */
export const TruncatedText = ({ text, tooltip, as: Tag = 'span', className, position = 'top', children, ...rest }) => {
  const ref = useRef(null)
  const [cortado, setCortado] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined

    const medir = () => setCortado(el.scrollWidth > el.clientWidth + 1)
    medir()
    const frame = requestAnimationFrame(medir)
    if (typeof ResizeObserver === 'undefined') return () => cancelAnimationFrame(frame)

    const observer = new ResizeObserver(medir)
    observer.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [text, children])

  return (
    <Tooltip content={tooltip ?? text} position={position} disabled={!cortado} bare>
      <Tag ref={ref} className={className} tabIndex={cortado ? 0 : undefined} {...rest}>
        {children ?? text}
      </Tag>
    </Tooltip>
  )
}
