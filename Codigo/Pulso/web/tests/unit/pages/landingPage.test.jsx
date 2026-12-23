import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import { describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import LandingPage from '@/pages/LandingPage.jsx'
import authReducer, { clearUser, setUser } from '@/store/slices/authSlice'
import { hasSessionHint, syncSessionHint, watchSessionHint } from '@/utils/sessionHint.js'

const { authState } = vi.hoisted(() => ({
  authState: { isAuthenticated: false, sessionChecked: false },
}))

vi.mock('@/store/hooks', () => ({
  useAppSelector: (selector) => selector({ auth: authState }),
  useAppDispatch: () => vi.fn(),
}))

function renderLanding() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<p>Área logada</p>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  )
}

const landingTitle = () => document.querySelector('.landing-hero__title')

describe('LandingPage — sessão (PULSO-TASK-223 / PRD-16)', { timeout: 20000 }, () => {
  it('usuário com sessão: não renderiza a landing enquanto o GET /me não termina', () => {
    syncSessionHint(true)
    Object.assign(authState, { isAuthenticated: false, sessionChecked: false })

    renderLanding()

    expect(landingTitle()).toBeNull()
    expect(screen.getByRole('status', { name: 'Carregando...' })).toBeInTheDocument()
  })

  it('sessão verificada e autenticada: redireciona para a área logada sem renderizar a landing', () => {
    syncSessionHint(true)
    Object.assign(authState, { isAuthenticated: true, sessionChecked: true })

    renderLanding()

    expect(screen.getByText('Área logada')).toBeInTheDocument()
    expect(landingTitle()).toBeNull()
  })

  it('visitante sem marcador de sessão vê a landing sem esperar a API', () => {
    Object.assign(authState, { isAuthenticated: false, sessionChecked: false })

    renderLanding()

    expect(landingTitle()).not.toBeNull()
  })

  it('sessão verificada sem usuário mostra a landing', () => {
    syncSessionHint(true)
    Object.assign(authState, { isAuthenticated: false, sessionChecked: true })

    renderLanding()

    expect(landingTitle()).not.toBeNull()
  })

  it('o marcador acompanha o resultado da verificação no store', () => {
    const store = configureStore({ reducer: { auth: authReducer } })
    const unsubscribe = watchSessionHint(store)

    expect(hasSessionHint()).toBe(false)
    store.dispatch(setUser({ id: 'u1', nome: 'Ana' }))
    expect(hasSessionHint()).toBe(true)
    store.dispatch(clearUser())
    expect(hasSessionHint()).toBe(false)

    unsubscribe()
  })
})
