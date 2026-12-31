import { useEffect, useRef } from 'react'
import { PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react'
import { PulsoBrand, PulsoLogoMark } from '@/components/features/auth/PulsoBrand'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { cn } from '@/design-system/utils/cn.js'
import { SidebarNavItem } from './SidebarNavItem'

export function Sidebar({ mobile = false, onClose, sidebarState }) {
  const { isCollapsed, searchQuery, filteredNav, isGroupOpen, setSearchQuery, toggleCollapse, toggleGroup } =
    sidebarState
  const collapsed = !mobile && isCollapsed
  const buscaRef = useRef(null)

  const abrirBusca = () => {
    toggleCollapse()
    // o campo só existe depois que o menu abre
    requestAnimationFrame(() => buscaRef.current?.querySelector('input')?.focus())
  }

  return (
    <aside
      className={cn('menu', collapsed && 'menu--recolhido', mobile && 'menu--celular')}
      // tocar na tela em que já está também fecha: sem troca de endereço, nada mais fecharia
      onClick={mobile ? (e) => e.target.closest('a') && onClose?.() : undefined}
    >
      <div className="menu__topo">
        {collapsed ? <PulsoLogoMark size={34} /> : <PulsoBrand to="/dashboard" showTagline={false} />}
        {mobile ? (
          <button type="button" className="menu__fechar" onClick={onClose} aria-label="Fechar menu">
            <X size={18} strokeWidth={2.3} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="menu__busca" ref={buscaRef}>
        {collapsed ? (
          <Tooltip content="Buscar no menu" position="right" bare>
            <button type="button" className="menu__lupa" onClick={abrirBusca} aria-label="Buscar no menu">
              <Search size={18} aria-hidden="true" />
            </button>
          </Tooltip>
        ) : (
          <InputSearch
            size="compact"
            placeholder="Buscar no menu"
            aria-label="Buscar no menu"
            value={searchQuery}
            onChange={setSearchQuery}
          />
        )}
      </div>

      <nav className="menu__lista" aria-label="Principal">
        {filteredNav.length === 0 ? (
          <p className="menu__nada" role="status">
            Nada com esse nome
          </p>
        ) : null}
        {filteredNav.map((item) => (
          <SidebarNavItem
            key={item.id}
            item={item}
            collapsed={collapsed}
            aberto={isGroupOpen(item.id)}
            onToggle={() => toggleGroup(item.id)}
          />
        ))}
      </nav>

      {mobile ? null : (
        <div className="menu__pe">
          <button
            type="button"
            className="menu__recolher"
            onClick={toggleCollapse}
            aria-label={collapsed ? 'Expandir menu' : undefined}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={18} aria-hidden="true" />
            )}
            {collapsed ? null : 'Recolher menu'}
          </button>
        </div>
      )}
    </aside>
  )
}

/** Menu completo do celular: ocupa a tela e devolve o foco a quem abriu. */
export function SidebarDrawer({ open, onClose, sidebarState }) {
  const raiz = useRef(null)
  const fechar = useRef(onClose)
  useEffect(() => {
    fechar.current = onClose
  })

  useEffect(() => {
    if (!open) return undefined
    const anterior = document.activeElement
    const rolagem = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    raiz.current?.querySelector('button')?.focus()

    const aoTeclar = (e) => {
      if (e.key === 'Escape') fechar.current?.()
      if (e.key !== 'Tab') return
      const itens = [...raiz.current.querySelectorAll('a[href], button, input')].filter((x) => !x.closest('[inert]'))
      const [primeiro, ultimo] = [itens[0], itens.at(-1)]
      const sai = e.shiftKey ? document.activeElement === primeiro : document.activeElement === ultimo
      if (sai) {
        e.preventDefault()
        ;(e.shiftKey ? ultimo : primeiro).focus()
      }
    }
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.body.style.overflow = rolagem
      anterior?.focus?.()
    }
  }, [open])

  if (!open) return null
  return (
    <div className="menu-celular" ref={raiz} role="dialog" aria-modal="true" aria-label="Menu">
      <Sidebar mobile onClose={onClose} sidebarState={sidebarState} />
    </div>
  )
}
