import { useState, useRef, useEffect, useCallback } from 'react'

/** Hook compartilhado: abrir/fechar dropdown (click outside + Esc) */
export function useSelectDropdown(disabled = false) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef(null)
  const dropdownRef = useRef(null)

  const close = useCallback(() => setIsOpen(false), [])

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event) => {
      if (ref.current?.contains(event.target)) return
      if (dropdownRef.current?.contains(event.target)) return
      close()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [isOpen, close])

  useEffect(() => {
    if (!isOpen) return undefined

    // Capture on window runs before the Modal's bubble listener on document.
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopImmediatePropagation()
      close()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [isOpen, close])

  const toggle = () => {
    if (!disabled) setIsOpen((o) => !o)
  }

  return { isOpen, setIsOpen, toggle, close, ref, dropdownRef }
}
