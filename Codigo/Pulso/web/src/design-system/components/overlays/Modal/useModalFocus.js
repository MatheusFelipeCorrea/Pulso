import { useEffect, useId, useRef } from 'react'

/** Modais abertos, do mais antigo ao do topo: Esc e Tab valem só para o último. */
const abertos = []

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useModalFocus(isOpen, dialogRef, onClose) {
  const tituloId = useId()
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!isOpen) return undefined
    const dialog = dialogRef.current
    const anterior = document.activeElement
    const marca = {}
    abertos.push(marca)

    const titulo = dialog?.querySelector('h1, h2, h3')
    if (titulo) {
      titulo.id ||= tituloId
      dialog.setAttribute('aria-labelledby', titulo.id)
    }
    if (dialog && !dialog.contains(document.activeElement)) dialog.focus()

    const aoTeclar = (event) => {
      if (abertos.at(-1) !== marca) return
      if (event.key === 'Escape') {
        onCloseRef.current?.()
        return
      }
      if (event.key !== 'Tab' || !dialog) return

      const ativo = document.activeElement
      // foco num popover fora do diálogo (ex.: calendário em portal): não interfere
      if (ativo !== document.body && !dialog.contains(ativo)) return

      const itens = [...dialog.querySelectorAll(FOCAVEIS)]
      if (!itens.length) {
        event.preventDefault()
        return
      }
      const primeiro = itens[0]
      const ultimo = itens.at(-1)
      if (event.shiftKey && (ativo === primeiro || ativo === dialog)) {
        event.preventDefault()
        ultimo.focus()
      } else if (!event.shiftKey && (ativo === ultimo || ativo === document.body)) {
        event.preventDefault()
        primeiro.focus()
      }
    }

    window.addEventListener('keydown', aoTeclar)
    return () => {
      window.removeEventListener('keydown', aoTeclar)
      abertos.splice(abertos.indexOf(marca), 1)
      anterior?.focus?.()
    }
  }, [isOpen, dialogRef, tituloId])
}
