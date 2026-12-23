import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import LandingPage from '@/pages/LandingPage.jsx'
import { FEATURES, FOOTER_LINKS, NAV_LINKS } from '@/components/features/landing/landingData.js'

vi.mock('@/store/hooks', () => ({
  useAppSelector: (selector) => selector({ auth: { isAuthenticated: false, sessionChecked: true } }),
  useAppDispatch: () => vi.fn(),
}))

function renderLanding() {
  return render(
    <ThemeProvider>
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    </ThemeProvider>
  )
}

describe('conteúdo da homepage (PULSO-TASK-222 / PRD-07)', { timeout: 20000 }, () => {
  it('não exibe números de usuários nem depoimentos fictícios', () => {
    renderLanding()

    expect(screen.queryByText(/5\.000 usuários/)).not.toBeInTheDocument()
    expect(screen.queryByText('O que nossos usuários dizem')).not.toBeInTheDocument()
    expect(screen.queryByText('Juliana Silva')).not.toBeInTheDocument()
  })

  it('selos alinhados ao que existe: Dashboard sem "Em breve"; Chatbot, IA Insights e Gamificação em breve', () => {
    const badge = (title) => FEATURES.find((item) => item.title === title)?.badge
    expect(badge('Dashboard')).toBeUndefined()
    expect(badge('Chatbot')).toBe('Em breve')
    expect(badge('IA Insights')).toBe('Em breve')
    expect(badge('Gamificação')).toBe('Em breve')
  })

  it('não há links sociais genéricos', () => {
    renderLanding()

    ;['https://github.com', 'https://instagram.com', 'https://linkedin.com'].forEach((href) => {
      expect(document.querySelector(`a[href="${href}"]`)).toBeNull()
    })
    expect(FOOTER_LINKS.comunidade).toEqual([])
  })

  it('âncoras do menu e do rodapé apontam para seções existentes da homepage', () => {
    renderLanding()

    NAV_LINKS.forEach((link) => {
      const target = document.getElementById(link.id)
      expect(target, `#${link.id}`).not.toBeNull()
      expect(target.tagName).toBe('SECTION')
    })
    FOOTER_LINKS.navegacao.forEach((link) => {
      const target = document.getElementById(link.href.replace('#', ''))
      expect(target, link.href).not.toBeNull()
      expect(target.tagName).toBe('SECTION')
    })

    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    expect(within(nav).queryByText('Preços')).not.toBeInTheDocument()
    expect(within(nav).queryByText('Roadmap')).not.toBeInTheDocument()
  })
})

describe('homepage — seções e CTAs (PULSO-TASK-227 / PULSO-FEAT-039)', { timeout: 20000 }, () => {
  it('renderiza o hero e um card para cada módulo', () => {
    renderLanding()

    expect(document.querySelector('.landing-hero__title')).not.toBeNull()
    FEATURES.forEach((feature) => {
      expect(screen.getAllByText(feature.title).length).toBeGreaterThan(0)
    })
  })

  it('todos os "Começar Grátis" e "Criar Conta Grátis →" levam ao cadastro; "Entrar" ao login', () => {
    renderLanding()

    const comecar = screen.getAllByRole('link', { name: 'Começar Grátis' })
    expect(comecar.length).toBeGreaterThanOrEqual(2)
    comecar.forEach((link) => expect(link).toHaveAttribute('href', '/register'))
    expect(screen.getByRole('link', { name: 'Criar Conta Grátis →' })).toHaveAttribute('href', '/register')
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/login')
  })
})
