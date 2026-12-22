import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { GuestRoute } from '@/components/routing/ProtectedRoute.jsx'
import { DEFAULT_AUTHENTICATED_ROUTE } from '@/config/defaultAuthenticatedRoute.js'

const { authState } = vi.hoisted(() => ({
  authState: { isAuthenticated: false, sessionChecked: false },
}))

vi.mock('@/store/hooks', () => ({
  useAppSelector: (selector) => selector({ auth: authState }),
  useAppDispatch: () => vi.fn(),
}))

function renderGuestRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<GuestRoute><p>Tela de login</p></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><p>Tela de cadastro</p></GuestRoute>} />
        <Route path={DEFAULT_AUTHENTICATED_ROUTE} element={<p>Área logada</p>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('GuestRoute — redirect de usuário autenticado (PULSO-TASK-227 / PULSO-FEAT-039)', () => {
  it.each([
    ['/login', 'Tela de login'],
    ['/register', 'Tela de cadastro'],
  ])('%s com sessão autenticada vai para a área logada', (path, tela) => {
    Object.assign(authState, { isAuthenticated: true, sessionChecked: true })

    renderGuestRoute(path)

    expect(screen.getByText('Área logada')).toBeInTheDocument()
    expect(screen.queryByText(tela)).not.toBeInTheDocument()
  })

  it.each([
    ['/login', 'Tela de login'],
    ['/register', 'Tela de cadastro'],
  ])('%s para visitante mostra a tela pública', (path, tela) => {
    Object.assign(authState, { isAuthenticated: false, sessionChecked: true })

    renderGuestRoute(path)

    expect(screen.getByText(tela)).toBeInTheDocument()
  })

  it('não renderiza nada enquanto a sessão não foi verificada', () => {
    Object.assign(authState, { isAuthenticated: false, sessionChecked: false })

    const { container } = renderGuestRoute('/login')

    expect(container).toBeEmptyDOMElement()
  })
})
