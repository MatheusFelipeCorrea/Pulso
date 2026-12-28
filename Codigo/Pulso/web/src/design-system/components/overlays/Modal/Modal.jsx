import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../../utils/cn.js'
import { useModalFocus } from './useModalFocus.js'
import { modalOverlayVariants, modalContentVariants } from './Modal.styles.jsx'

/** Modal — overlay com portal, Esc e click outside */
export const Modal = ({
  isOpen,
  onClose,
  size = 'md',
  closeOnOverlay = true,
  children,
  className,
  overlayClassName,
}) => {
  const dialogRef = useRef(null)
  const handleClose = () => onClose?.()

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

  return createPortal(
    <div
      className={cn(modalOverlayVariants(), overlayClassName)}
      onClick={closeOnOverlay ? handleClose : undefined}
      role="presentation"
    >
      <div className="flex min-h-full items-center justify-center py-4 sm:py-6">
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          className={cn(modalContentVariants({ size }), className)}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
