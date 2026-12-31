import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { PulsoBrand } from '@/components/features/auth/PulsoBrand'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { useTheme } from '@/design-system/hooks/useTheme.js'
import { NAV_LINKS } from './landingData.js'
import { comportamentoDaRolagem } from '@/design-system/hooks/useReducedMotion.js'

const MOBILE_MENU_ID = 'landing-mobile-menu'

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: comportamentoDaRolagem(), block: 'start' })
}

/**
 * Header público — homepage, login e cadastro.
 * @param {'login' | 'register' | null} activeAuth — destaca a ação da tela atual
 */
export function PublicHeader({ activeAuth = null }) {
  const { theme, setThemePreference } = useTheme()
  const location = useLocation()
  const isLanding = location.pathname === '/'
  // PULSO-TASK-221 (PRD-06 / RF-085): abaixo de 900px a navegação e o "Entrar" ficam no menu hambúrguer.
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  const renderNavLinks = (onNavigate) =>
    NAV_LINKS.map((link) =>
      isLanding ? (
        <button
          key={link.id}
          type="button"
          className="landing-header__nav-link"
          onClick={() => {
            onNavigate?.()
            scrollToSection(link.id)
          }}
        >
          {link.label}
        </button>
      ) : (
        <Link key={link.id} to={`/#${link.id}`} className="landing-header__nav-link" onClick={() => onNavigate?.()}>
          {link.label}
        </Link>
      )
    )

  const renderLogin = (onNavigate) =>
    activeAuth === 'login' ? (
      <span className="landing-header__login landing-header__login--active" aria-current="page">
        Entrar
      </span>
    ) : (
      <Link to="/login" className="landing-header__login" onClick={() => onNavigate?.()}>
        Entrar
      </Link>
    )

  return (
    <header className="landing-header">
      <div className="landing-container landing-header__inner">
        <PulsoBrand to="/" showTagline={false} className="landing-header__brand" />

        <nav className="landing-header__nav" aria-label="Navegação principal">
          {renderNavLinks()}
        </nav>

        <div className="landing-header__actions">
          <div className="landing-theme-toggle" role="group" aria-label="Tema da interface">
            <Tooltip content="Modo claro" position="bottom">
              <button
                type="button"
                className={`landing-theme-toggle__option${theme === 'light' ? ' landing-theme-toggle__option--active' : ''}`}
                onClick={() => setThemePreference('light')}
                aria-label="Modo claro"
                aria-pressed={theme === 'light'}
              >
                <Sun size={16} strokeWidth={2} />
              </button>
            </Tooltip>
            <Tooltip content="Modo escuro" position="bottom">
              <button
                type="button"
                className={`landing-theme-toggle__option${theme === 'dark' ? ' landing-theme-toggle__option--active' : ''}`}
                onClick={() => setThemePreference('dark')}
                aria-label="Modo escuro"
                aria-pressed={theme === 'dark'}
              >
                <Moon size={16} strokeWidth={2} />
              </button>
            </Tooltip>
          </div>

          {renderLogin()}

          {activeAuth === 'register' ? (
            <Button variant="primary" size="md" disabled aria-current="page">
              Começar Grátis
            </Button>
          ) : (
            <Link to="/register">
              <Button variant="primary" size="md">
                Começar Grátis
              </Button>
            </Link>
          )}

          <Tooltip content={menuOpen ? 'Fechar menu' : 'Abrir menu'} position="bottom">
            <button
              type="button"
              className="landing-header__menu-toggle"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls={MOBILE_MENU_ID}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </button>
          </Tooltip>
        </div>
      </div>

      {menuOpen ? (
        <div id={MOBILE_MENU_ID} className="landing-header__mobile-menu">
          <nav className="landing-container landing-header__mobile-nav" aria-label="Menu mobile">
            {renderNavLinks(closeMenu)}
            {renderLogin(closeMenu)}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
