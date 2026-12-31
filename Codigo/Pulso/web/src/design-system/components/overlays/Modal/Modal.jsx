import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../../utils/cn.js'
import { ModalCapa } from './ModalCapa.jsx'
import { useModalFocus } from './useModalFocus.js'
import { modalOverlayVariants, modalContentVariants } from './Modal.styles.jsx'

/**
 * Janela única do Pulso: capa desenhada, conteúdo e ação. No celular sobe de baixo.
 *
 * @param {object} props.capa - { titulo, texto, cor, desenho }. `cor` é uma cor de módulo.
 *   Sem `capa`, o conteúdo precisa trazer o próprio título e o botão de fechar.
 * @param {('sm'|'md'|'lg'|'xl'|'2xl')} [props.size='md']
 */
export const Modal = ({
  isOpen,
  onClose,
  size = 'md',
  closeOnOverlay = true,
  capa,
  children,
  className,
  overlayClassName,
}) => {
  const dialogRef = useRef(null)
  // o clique só fecha se começou no fundo: arrastar para selecionar texto não fecha a janela
  const comecouNoFundo = useRef(false)

  useModalFocus(isOpen, dialogRef, onClose)

  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

  if (!isOpen) return null

  // lista ou calendário aberto em portal não está dentro da janela, mas também não é o fundo
  const noFundo = (e) => e.currentTarget.contains(e.target) && !dialogRef.current?.contains(e.target)

  return createPortal(
    <div
      className={cn(modalOverlayVariants(), overlayClassName)}
      onPointerDown={(e) => {
        comecouNoFundo.current = noFundo(e)
      }}
      onClick={(e) => {
        if (closeOnOverlay && comecouNoFundo.current && noFundo(e)) onClose?.()
      }}
      role="presentation"
    >
      <div className="ds-modal-centro">
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          className={cn(modalContentVariants({ size }), className)}
        >
          {capa ? <ModalCapa {...capa} onClose={capa.semFechar ? undefined : onClose} /> : null}
          {capa ? <div className="ds-modal__conteudo">{children}</div> : children}
        </div>
      </div>
    </div>,
    document.body
  )
}
