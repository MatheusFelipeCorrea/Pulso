import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import MainLayout from '@/components/layouts/MainLayout/MainLayout.jsx'
import { filtrarMenu, estaEm } from '@/components/layouts/Sidebar/useSidebarState.js'
import { SIDEBAR_NAV } from '@/config/sidebarNavigation.js'
import App from '@/App.jsx?raw'

vi.mock('@/hooks/useUserSync.js', () => ({ useUserSync: () => {} }))
vi.mock('@/components/layouts/NotificationBell/NotificationBell.jsx', () => ({ NotificationBell: () => null }))
vi.mock('@/components/features/chatbot/ChatPanel.jsx', () => ({ ChatPanel: () => <p>conversa</p> }))
vi.mock('@/hooks/useChatbot.js', () => ({ useChatbot: () => ({ novaConversa: () => {} }) }))

let largo = true
const montar = (rota = '/dashboard', user = { nome: 'Ana Lima', email: 'ana@x.com', modoUso: 'CLT' }) => {
  const store = configureStore({ reducer: { auth: (s = { user }) => s } })
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[rota]}>
        <ThemeProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="*" element={<h1>tela</h1>} />
            </Route>
          </Routes>
        </ThemeProvider>
      </MemoryRouter>
    </Provider>
  )
}

beforeEach(() => {
  window.localStorage.clear()
  largo = true
  window.matchMedia = (q) => ({
    matches: q.includes('min-width: 1024px') ? largo : false,
    addEventListener: () => {},
    removeEventListener: () => {},
  })
})

const principal = () => screen.getByRole('navigation', { name: 'Principal' })

describe('menu do computador', () => {
  it('abre já com o grupo da tela atual, inclusive dentro de um detalhe', () => {
    montar('/trips/abc')
    expect(within(principal()).getByRole('button', { name: /Meus planos/ })).toHaveAttribute('aria-expanded', 'true')
    expect(within(principal()).getByRole('link', { name: 'Viagens' })).toHaveAttribute('aria-current', 'page')
    expect(within(principal()).getByRole('button', { name: /Meu dinheiro/ })).toHaveAttribute('aria-expanded', 'false')
  })

  it('grupo fechado sai do teclado e do leitor de tela', () => {
    montar()
    const grupo = within(principal()).getByRole('button', { name: /Com outras pessoas/ })
    const painel = document.getElementById(grupo.getAttribute('aria-controls'))
    expect(painel).toHaveAttribute('inert')
    fireEvent.click(grupo)
    expect(painel).not.toHaveAttribute('inert')
  })

  it('lembra que estava recolhido e mostra todas as telas como ícone', () => {
    const { unmount } = montar()
    fireEvent.click(screen.getByRole('button', { name: 'Recolher menu' }))
    unmount()
    montar()
    expect(screen.getByRole('button', { name: 'Expandir menu' })).toBeInTheDocument()
    expect(within(principal()).getAllByRole('link')).toHaveLength(13)
  })

  it('Vale Transporte some para quem não usa', () => {
    montar('/budget', { nome: 'Pat', modoUso: 'PESSOA_FISICA' })
    expect(within(principal()).queryByRole('link', { name: 'Vale Transporte' })).toBeNull()
    expect(within(principal()).getByRole('link', { name: 'Orçamento' })).toBeInTheDocument()
  })

  it('a busca acha sem acento e avisa quando não tem', () => {
    montar()
    const campo = screen.getByPlaceholderText('Buscar no menu')
    fireEvent.change(campo, { target: { value: 'divida' } })
    expect(filtrarMenu(SIDEBAR_NAV, 'divida')[0].children.map((c) => c.id)).toEqual(['dividas'])
    expect(filtrarMenu(SIDEBAR_NAV, 'planos')[0].children).toHaveLength(3)
    expect(filtrarMenu(SIDEBAR_NAV, 'xpto')).toEqual([])
  })

  it('toda tela do menu tem rota', () => {
    const paginas = SIDEBAR_NAV.flatMap((i) => i.children ?? [i])
    const sem = paginas.filter((p) => !App.includes(`path="${p.path.slice(1)}"`)).map((p) => p.path)
    expect(sem).toEqual([])
    expect(estaEm('/trips', '/trips-antigas')).toBe(false)
  })
})

describe('topo', () => {
  it('troca o tema e abre a conta pelo teclado', async () => {
    montar()
    fireEvent.click(screen.getByRole('button', { name: 'Usar modo escuro' }))
    expect(document.documentElement).toHaveClass('dark')
    fireEvent.click(screen.getByRole('button', { name: 'Usar modo claro' }))

    const conta = screen.getByRole('button', { name: /Menu de ?Ana/ })
    await userEvent.click(conta)
    expect(screen.getByText('ana@x.com')).toBeInTheDocument()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Meu perfil' })).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', { name: 'Sair' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(conta).toHaveFocus()
  })
})

describe('celular', () => {
  beforeEach(() => {
    largo = false
  })

  it('a barra tem os atalhos e o menu completo repete os grupos do computador', () => {
    montar('/transactions')
    const barra = screen.getByRole('navigation', { name: 'Atalhos' })
    expect(within(barra).getByRole('link', { name: 'Transações' })).toHaveAttribute('aria-current', 'page')
    fireEvent.click(within(barra).getByRole('button', { name: 'Menu' }))
    const menu = screen.getByRole('dialog', { name: 'Menu' })
    for (const grupo of SIDEBAR_NAV.filter((i) => i.children)) {
      expect(within(menu).getByRole('button', { name: new RegExp(grupo.label) })).toBeInTheDocument()
    }
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  })

  it('escolher uma tela fecha o menu', () => {
    montar('/dashboard')
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Menu' })).getByRole('link', { name: 'Calendário' }))
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  })

  it('tocar na tela em que já está também fecha o menu', () => {
    montar('/dashboard')
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Menu' })).getByRole('link', { name: 'Início' }))
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull()
  })

  it('o Pulsinho abre e fecha a conversa', () => {
    montar('/goals')
    const botao = screen.getByRole('button', { name: 'Falar com o Pulsinho' })
    fireEvent.click(botao)
    expect(screen.getByRole('dialog', { name: 'Pulsinho' })).toBeInTheDocument()
    fireEvent.click(botao)
    expect(botao).toHaveAttribute('aria-expanded', 'false')
  })
})
