import { Fragment, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, Moon, Sun } from 'lucide-react'
import { Sidebar, SidebarDrawer } from '@/components/layouts/Sidebar/Sidebar'
import { useSidebarState } from '@/components/layouts/Sidebar/useSidebarState'
import { useIsDesktop } from '@/design-system/hooks/useMediaQuery'
import { useTheme } from '@/design-system/hooks/useTheme.js'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { NotificationBell } from '@/components/layouts/NotificationBell/NotificationBell.jsx'
import { UserMenu } from '@/components/layouts/UserMenu/UserMenu.jsx'
import { useUserSync } from '@/hooks/useUserSync.js'
import { ValuesToggle } from '@/components/layouts/ValuesToggle/ValuesToggle.jsx'
import { useValoresOcultos } from '@/hooks/useValoresOcultos.js'
import { ChatLauncher } from '@/components/features/chatbot/ChatLauncher.jsx'
import { PulsoBrand } from '@/components/features/auth/PulsoBrand'
import { SemInternet } from '@/components/layouts/SemInternet.jsx'
import { BarraCelular } from './BarraCelular.jsx'
import { EVENTO_DADOS_ATUALIZADOS } from '@/utils/chatbotUtils.js'
import '@/styles/area-logada.css'

// telas que mostram lançamentos; o painel já escuta o aviso sozinho e atualiza sem piscar
const MOSTRAM_LANCAMENTOS = [
  '/transactions',
  '/transport-voucher',
  '/budget',
  '/calendar',
  '/goals',
  '/debts',
  '/expense-split',
  '/reports',
  '/insights',
]

const dataDeHoje = () => {
  const texto = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  return texto.replace('-feira', '').replace(/^./, (l) => l.toUpperCase())
}

function BotaoTema() {
  const { theme, setThemePreference } = useTheme()
  const escuro = theme === 'dark'
  return (
    <IconButton
      variant="ghost"
      tooltipPosition="bottom"
      ariaLabel={escuro ? 'Usar modo claro' : 'Usar modo escuro'}
      icon={escuro ? <Sun size={20} /> : <Moon size={20} />}
      onClick={() => setThemePreference(escuro ? 'light' : 'dark')}
    />
  )
}

export default function MainLayout() {
  const isDesktop = useIsDesktop()
  const sidebarState = useSidebarState()
  const { isCollapsed, mobileOpen, openMobile, closeMobile } = sidebarState
  const [assistenteAberto, setAssistenteAberto] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useUserSync()
  const [valoresOcultos] = useValoresOcultos()

  // o Pulsinho anotou algo: a tela de trás busca de novo, senão parece que não salvou
  const [versao, setVersao] = useState(0)
  useEffect(() => {
    if (!MOSTRAM_LANCAMENTOS.includes(pathname)) return undefined
    const aoMudar = () => setVersao((v) => v + 1)
    window.addEventListener(EVENTO_DADOS_ATUALIZADOS, aoMudar)
    return () => window.removeEventListener(EVENTO_DADOS_ATUALIZADOS, aoMudar)
  }, [pathname])

  return (
    <div className="casca main-layout" data-sidebar-collapsed={isDesktop && isCollapsed ? 'true' : 'false'}>
      <a className="pular-menu" href="#conteudo">
        Pular para o conteúdo
      </a>

      {isDesktop ? (
        <Sidebar sidebarState={sidebarState} />
      ) : (
        <SidebarDrawer open={mobileOpen} onClose={closeMobile} sidebarState={sidebarState} />
      )}

      <div className="casca__corpo">
        <header className="topo">
          {isDesktop ? (
            <p className="topo__data">
              <CalendarDays size={18} aria-hidden="true" />
              {dataDeHoje()}
            </p>
          ) : (
            <PulsoBrand to="/dashboard" showTagline={false} className="topo__marca" />
          )}
          <div className="topo__acoes">
            <ValuesToggle />
            <NotificationBell />
            <BotaoTema />
            <UserMenu compact={!isDesktop} />
          </div>
        </header>

        <SemInternet />

        {/* A chave recria a tela para os valores já formatados acompanharem o "ocultar" */}
        <main className="casca__conteudo" id="conteudo" tabIndex={-1} key={valoresOcultos ? 'ocultos' : 'visiveis'}>
          <Fragment key={versao}>
            <Outlet />
          </Fragment>
        </main>
      </div>

      <ChatLauncher aberto={assistenteAberto} onAberto={setAssistenteAberto} comBotao={isDesktop} />

      {isDesktop ? null : (
        <BarraCelular
          menuAberto={mobileOpen}
          onMenu={openMobile}
          assistenteAberto={assistenteAberto}
          onAssistente={() => (pathname === '/chatbot' ? navigate('/dashboard') : setAssistenteAberto((v) => !v))}
        />
      )}
    </div>
  )
}
