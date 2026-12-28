import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Sidebar, SidebarDrawer } from '@/components/layouts/Sidebar/Sidebar'
import { useSidebarState } from '@/components/layouts/Sidebar/useSidebarState'
import { useIsDesktop } from '@/design-system/hooks/useMediaQuery'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { NotificationBell } from '@/components/layouts/NotificationBell/NotificationBell.jsx'
import { UserMenu } from '@/components/layouts/UserMenu/UserMenu.jsx'
import { useUserSync } from '@/hooks/useUserSync.js'
import { ValuesToggle } from '@/components/layouts/ValuesToggle/ValuesToggle.jsx'
import { useValoresOcultos } from '@/hooks/useValoresOcultos.js'
import { ChatLauncher } from '@/components/features/chatbot/ChatLauncher.jsx'

export function MainLayout() {
  const isDesktop = useIsDesktop()
  const sidebarState = useSidebarState()
  const { isCollapsed, mobileOpen, openMobile, closeMobile } = sidebarState
  useUserSync()
  const [valoresOcultos] = useValoresOcultos()

  return (
    <div
      className="main-layout"
      data-sidebar-collapsed={isDesktop && isCollapsed ? 'true' : 'false'}
    >
      {isDesktop ? (
        <Sidebar sidebarState={sidebarState} />
      ) : (
        <SidebarDrawer open={mobileOpen} onClose={closeMobile} sidebarState={sidebarState} />
      )}

      <div className="main-layout__content">
        {!isDesktop && (
          <header className="main-layout__mobile-header">
            <IconButton
              variant="ghost"
              size="md"
              ariaLabel="Abrir menu"
              icon={<Menu size={22} />}
              onClick={openMobile}
            />
            <span className="main-layout__mobile-title">Pulso</span>
            <ValuesToggle />
            <NotificationBell />
            <UserMenu compact />
          </header>
        )}

        {isDesktop ? (
          <header className="main-layout__toolbar">
            <ValuesToggle />
            <NotificationBell />
            <UserMenu compact />
          </header>
        ) : null}

        {/* A chave recria a tela para os valores já formatados acompanharem o "ocultar" */}
        <main className="main-layout__main" key={valoresOcultos ? 'ocultos' : 'visiveis'}>
          <Outlet />
        </main>
      </div>

      <ChatLauncher />
    </div>
  )
}
