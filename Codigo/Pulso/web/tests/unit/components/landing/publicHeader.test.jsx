import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import { PublicHeader } from '@/components/features/landing/PublicHeader.jsx'
import { NAV_LINKS } from '@/components/features/landing/landingData.js'

function renderHeader({ path = '/', activeAuth = null } = {}) {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <PublicHeader activeAuth={activeAuth} />
      </MemoryRouter>
    </ThemeProvider>
  )
}

describe('PublicHeader — menu mobile (PULSO-TASK-221 / PRD-06 / RF-085)', { timeout: 20000 }, () => {
  it('abre o menu hambúrguer com a navegação e o "Entrar"', () => {
    renderHeader()

    const toggle = screen.getByRole('button', { name: 'Abrir menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('navigation', { name: 'Menu mobile' })).not.toBeInTheDocument()

    fireEvent.click(toggle)

    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true')
    const menu = screen.getByRole('navigation', { name: 'Menu mobile' })
    NAV_LINKS.forEach((link) => {
      expect(within(menu).getByRole('button', { name: link.label })).toBeInTheDocument()
    })
    expect(within(menu).getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/login')
  })

  it('fecha o menu ao escolher um item e com Escape', () => {
    renderHeader()

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const menu = screen.getByRole('navigation', { name: 'Menu mobile' })
    fireEvent.click(within(menu).getByRole('button', { name: NAV_LINKS[0].label }))
    expect(screen.queryByRole('navigation', { name: 'Menu mobile' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('navigation', { name: 'Menu mobile' })).not.toBeInTheDocument()
  })

  it('fora da homepage os itens do menu são links para as âncoras', () => {
    renderHeader({ path: '/login', activeAuth: 'login' })

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const menu = screen.getByRole('navigation', { name: 'Menu mobile' })
    expect(within(menu).getByRole('link', { name: NAV_LINKS[0].label })).toHaveAttribute(
      'href',
      `/#${NAV_LINKS[0].id}`
    )
    expect(within(menu).getByText('Entrar')).toHaveAttribute('aria-current', 'page')
  })
})
