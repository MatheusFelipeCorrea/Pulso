import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, Gamepad2, LogOut, Settings, UserRound } from 'lucide-react'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearUser } from '@/store/slices/authSlice'
import { clearAuthTokens, logout as logoutApi } from '@/services/authService'
import { getUserDisplayName } from '@/utils/userDisplayName'

export function UserMenu({ compact = false }) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const gatilhoRef = useRef(null)

  const nome = getUserDisplayName(user?.nome)
  const avatarUrl = user?.urlAvatar ?? null

  useEffect(() => {
    if (!open) return undefined

    const handleClickOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const aoTeclar = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        gatilhoRef.current?.focus()
        return
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      const itens = [...(rootRef.current?.querySelectorAll('[role="menuitem"]') ?? [])]
      if (!itens.length) return
      event.preventDefault()
      const atual = itens.indexOf(document.activeElement)
      const passo = event.key === 'ArrowDown' ? 1 : -1
      itens[(atual + passo + itens.length) % itens.length].focus()
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [open])

  const handleLogout = async () => {
    setOpen(false)
    try {
      await logoutApi()
    } catch {
      /* ignore */
    }
    clearAuthTokens()
    dispatch(clearUser())
    navigate('/login', { replace: true })
  }

  return (
    <div className="user-menu" ref={rootRef}>
      <button
        ref={gatilhoRef}
        type="button"
        className="user-menu__trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span aria-hidden="true">
          <Avatar src={avatarUrl} name={nome} size="sm" fallback="color" />
        </span>
        <span className="sr-only">Menu de {compact ? nome : null}</span>
        {compact ? null : (
          <>
            <span className="user-menu__name">{nome.split(' ')[0]}</span>
            <ChevronDown size={16} className="user-menu__chevron" aria-hidden />
          </>
        )}
      </button>

      {open ? (
        <div className="user-menu__dropdown" role="menu" aria-label="Conta">
          <div className="user-menu__quem">
            <Avatar src={avatarUrl} name={nome} size="md" fallback="color" />
            <span>
              <strong>{nome}</strong>
              {user?.email ? <small>{user.email}</small> : null}
            </span>
          </div>

          <Link to="/profile" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <UserRound size={18} aria-hidden />
            Meu perfil
          </Link>
          <Link to="/notifications" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Bell size={18} aria-hidden />
            Notificações
          </Link>
          <Link to="/settings" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Settings size={18} aria-hidden />
            Configurações
          </Link>
          <Link to="/achievements" className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Gamepad2 size={18} aria-hidden />
            Conquistas
          </Link>

          <div className="user-menu__divider" aria-hidden />

          <button
            type="button"
            className="user-menu__item user-menu__item--danger"
            role="menuitem"
            onClick={handleLogout}
          >
            <LogOut size={18} aria-hidden />
            Sair
          </button>
        </div>
      ) : null}
    </div>
  )
}
