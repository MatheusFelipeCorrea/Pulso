import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { Aviso } from '@/components/features/notifications/Aviso.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { useAbrirAviso } from '@/hooks/useAbrirAviso.js'
import { useNotificationCount, useNotificationList, useNotificationToasts } from '@/hooks/useNotifications.js'

const JANELA_AGRUPAMENTO_MS = 1200

export function NotificationBell() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast
  const [open, setOpen] = useState(false)
  const [liveMessage, setLiveMessage] = useState('')
  const rootRef = useRef(null)
  const panelRef = useRef(null)
  const triggerRef = useRef(null)

  const { ler, lerTudo, abrir, lendo } = useAbrirAviso()
  const { quantidade } = useNotificationCount()
  const {
    notificacoes,
    loading,
    falhou,
    reload: reloadList,
    reset,
  } = useNotificationList({
    enabled: open,
    lida: false,
    limite: 20,
  })

  // Várias notificações chegando juntas viram um aviso só, para não cobrir a tela.
  const filaRef = useRef([])
  const timerRef = useRef(null)

  const mostrarFila = useCallback(() => {
    const fila = filaRef.current
    filaRef.current = []
    timerRef.current = null
    if (fila.length === 0) return

    const variante = ['error', 'warning', 'success'].find((v) => fila.some((item) => item.variant === v))
    const texto = fila.length === 1 ? fila[0].text : `${fila.length} avisos novos no sino`
    setLiveMessage(texto)
    const mostrar = toastRef.current[variante] ?? toastRef.current.info
    mostrar(texto)
  }, [])

  const handleNotificationToast = useCallback(
    ({ variant, title, message }) => {
      filaRef.current.push({ variant, text: message ?? title })
      if (!timerRef.current) timerRef.current = window.setTimeout(mostrarFila, JANELA_AGRUPAMENTO_MS)
    },
    [mostrarFila]
  )

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  useNotificationToasts({ onToast: handleNotificationToast })

  useEffect(() => {
    if (!open) return undefined

    const handleClickOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    panelRef.current?.focus()

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  const handleToggle = () => {
    setOpen((value) => {
      const next = !value
      if (next) reloadList()
      else reset()
      return next
    })
  }

  const abrirAviso = (aviso) => {
    setOpen(false)
    abrir(aviso)
  }

  return (
    <div className="notification-bell" ref={rootRef}>
      <div className="notification-bell__live" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>

      <div className="notification-bell__trigger">
        <IconButton
          ref={triggerRef}
          variant="ghost"
          size="md"
          tooltip="Notificações"
          tooltipPosition="bottom"
          ariaLabel={`Notificações${quantidade > 0 ? `, ${quantidade} não lidas` : ''}`}
          aria-expanded={open}
          aria-haspopup="dialog"
          icon={<Bell size={20} />}
          onClick={handleToggle}
        />
        {quantidade > 0 ? (
          <span className="notification-bell__badge" aria-hidden="true">
            {quantidade > 9 ? '9+' : quantidade}
          </span>
        ) : null}
      </div>

      {open ? (
        <div
          ref={panelRef}
          className="notification-bell__dropdown"
          role="dialog"
          aria-label="Painel de notificações"
          tabIndex={-1}
        >
          <header className="sino__topo">
            <h2>Notificações</h2>
            {notificacoes.length ? (
              <Button variant="ghost" size="sm" onClick={lerTudo}>
                Marcar tudo como lido
              </Button>
            ) : null}
          </header>
          {loading && !notificacoes.length ? (
            <div className="sino__lista" aria-busy="true">
              <Skeleton height={60} />
              <Skeleton height={60} />
            </div>
          ) : notificacoes.length ? (
            <ul className="sino__lista">
              {notificacoes.map((aviso) => (
                <Aviso key={aviso.id} aviso={aviso} curto onAbrir={abrirAviso} onLer={ler} lendo={lendo === aviso.id} />
              ))}
            </ul>
          ) : (
            <div className="sino__vazio">
              <Pulsinho humor={falhou ? 'preocupado' : 'feliz'} tamanho={84} />
              <p>{falhou ? 'Não consegui buscar os avisos agora.' : 'Tudo em dia, nada novo.'}</p>
            </div>
          )}
          <Link to="/notifications" className="sino__todas" onClick={() => setOpen(false)}>
            Ver todas
          </Link>
        </div>
      ) : null}
    </div>
  )
}
