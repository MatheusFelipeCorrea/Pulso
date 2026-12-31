import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { PulsoBrand } from '@/components/features/auth/PulsoBrand'
import { useTheme } from '@/design-system/hooks/useTheme.js'
import { comportamentoDaRolagem } from '@/design-system/hooks/useReducedMotion.js'
import { NAV_LINKS } from './landingData.js'

const MENU_ID = 'publico-menu'

/** Topo de todas as páginas abertas. Na homepage os itens rolam; fora dela, levam até lá. */
export function PublicHeader({ activeAuth = null }) {
  const { theme, setThemePreference } = useTheme()
  const { pathname } = useLocation()
  const [aberto, setAberto] = useState(false)
  const escuro = theme === 'dark'

  useEffect(() => {
    if (!aberto) return undefined
    const aoTeclar = (e) => e.key === 'Escape' && setAberto(false)
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [aberto])

  const fechar = () => setAberto(false)

  const itens = NAV_LINKS.map((link) =>
    pathname === '/' ? (
      <button
        key={link.id}
        type="button"
        className="publico-topo__link"
        onClick={() => {
          fechar()
          document.getElementById(link.id)?.scrollIntoView({ behavior: comportamentoDaRolagem(), block: 'start' })
        }}
      >
        {link.label}
      </button>
    ) : (
      <Link key={link.id} to={`/#${link.id}`} className="publico-topo__link" onClick={fechar}>
        {link.label}
      </Link>
    )
  )

  const acesso = (id, to, texto, className) => (
    <Link to={to} className={className} aria-current={activeAuth === id ? 'page' : undefined} onClick={fechar}>
      {texto}
    </Link>
  )

  return (
    <header className="publico-topo">
      <div className="publico-topo__linha">
        <PulsoBrand to="/" showTagline={false} />
        <nav className="publico-topo__nav" aria-label="Navegação principal">
          {itens}
        </nav>
        <button
          type="button"
          className="publico-topo__icone"
          aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
          onClick={() => setThemePreference(escuro ? 'light' : 'dark')}
        >
          {escuro ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
        </button>
        {acesso('login', '/login', 'Entrar', 'publico-topo__link publico-topo__entrar')}
        {acesso('register', '/register', 'Criar conta', 'publico-botao publico-botao--topo')}
        <button
          type="button"
          className="publico-topo__icone publico-topo__abrir"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={aberto}
          aria-controls={MENU_ID}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>
      {aberto ? (
        <nav id={MENU_ID} className="publico-topo__menu" aria-label="Menu mobile">
          {itens}
          {acesso('login', '/login', 'Entrar na minha conta', 'publico-topo__link publico-topo__link--forte')}
        </nav>
      ) : null}
    </header>
  )
}
