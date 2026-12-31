import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer from '@/store/slices/authSlice'
import { ThemeProvider } from '@/components/ThemeProvider'
import * as authService from '@/services/authService'
import Login from '@/pages/Login.jsx'
import Register from '@/pages/Register.jsx'
import ForgotPassword from '@/pages/ForgotPassword.jsx'
import ResetPassword from '@/pages/ResetPassword.jsx'
import TermsOfUse from '@/pages/TermsOfUse.jsx'
import PrivacyPolicy from '@/pages/PrivacyPolicy.jsx'

vi.mock('@/services/authService')
const { toast } = vi.hoisted(() => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }))
vi.mock('@/design-system/components', async (original) => ({ ...(await original()), useToast: () => toast }))

const abrir = (path) =>
  render(
    <Provider store={configureStore({ reducer: { auth: authReducer } })}>
      <ThemeProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/register/email-sent" element={<p>Email enviado</p>} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/forgot-password/email-sent" element={<p>Link enviado</p>} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/reset-password/success" element={<p>Senha trocada</p>} />
            <Route path="/dashboard" element={<p>Painel</p>} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </Provider>
  )
const escrever = (nome, value) => fireEvent.change(screen.getByLabelText(nome), { target: { value } })
const erro = (status, message) => ({ response: { status, data: { message } } })

describe('Entrar (PULSO-TASK-321)', () => {
  beforeEach(() => vi.resetAllMocks())

  it('os campos são reconhecidos pelo gerenciador de senhas', () => {
    abrir('/login')
    const email = screen.getByLabelText('Email')
    const senha = screen.getByLabelText('Senha')
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('autocomplete', 'username')
    expect(email).toHaveAttribute('name', 'email')
    expect(senha).toHaveAttribute('type', 'password')
    expect(senha).toHaveAttribute('autocomplete', 'current-password')
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(senha).toHaveAttribute('type', 'text')
  })

  it('entra e abre o Pulso', async () => {
    authService.login.mockResolvedValue({ user: { id: 'u1', nome: 'Ana Lima' } })
    abrir('/login')
    escrever('Email', 'ana@email.com')
    escrever('Senha', 'Segredo@1')
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Painel')).toBeInTheDocument()
    expect(authService.login).toHaveBeenCalledWith({ email: 'ana@email.com', senha: 'Segredo@1', lembrarMe: false })
  })

  it('senha errada aparece no cartão e some quando a pessoa corrige', async () => {
    authService.login.mockRejectedValue(erro(401, 'Email ou senha não batem.'))
    abrir('/login')
    escrever('Email', 'ana@email.com')
    escrever('Senha', 'errada')
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('não batem')
    escrever('Senha', 'errada2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('conta sem confirmar oferece mandar o email de novo', async () => {
    authService.login.mockRejectedValue(erro(403, 'Confirme seu email'))
    authService.resendVerification.mockResolvedValue({})
    abrir('/login')
    escrever('Email', 'Ana@Email.com')
    escrever('Senha', 'Segredo@1')
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Mandar de novo' }))
    expect(await screen.findByText('Email enviado')).toBeInTheDocument()
    expect(authService.resendVerification).toHaveBeenCalledWith('ana@email.com')
  })

  it('o Google continua disponível em entrar e criar conta', () => {
    const { unmount } = abrir('/login')
    fireEvent.click(screen.getByRole('button', { name: /google/i }))
    unmount()
    abrir('/register')
    fireEvent.click(screen.getByRole('button', { name: /google/i }))
    expect(authService.loginWithGoogle).toHaveBeenCalledTimes(2)
  })
})

describe('Criar conta', () => {
  beforeEach(() => vi.resetAllMocks())

  it('só libera com senha forte e termos aceitos, e pede a senha uma vez', async () => {
    authService.register.mockResolvedValue({ email: 'ana@email.com' })
    abrir('/register')
    const criar = screen.getByRole('button', { name: 'Criar conta' })
    escrever('Como você se chama?', 'Ana Lima')
    escrever('Email', 'ana@email.com')
    escrever('Cria uma senha', 'fraca')
    fireEvent.click(screen.getByRole('checkbox'))
    await waitFor(() => expect(criar).toBeDisabled())
    escrever('Cria uma senha', 'Segredo@1')
    fireEvent.blur(screen.getByLabelText('Email'))
    await waitFor(() => expect(criar).toBeEnabled())
    fireEvent.click(criar)
    expect(await screen.findByText('Email enviado')).toBeInTheDocument()
    expect(authService.register.mock.calls[0][0]).toMatchObject({ senha: 'Segredo@1', confirmarSenha: 'Segredo@1', aceitarTermos: true })
  })
})

describe('Senha que a API recusa', () => {
  beforeEach(() => vi.resetAllMocks())

  it('trocar a senha explica o símbolo que não vale', async () => {
    authService.validateResetToken.mockResolvedValue({})
    abrir('/reset-password/abc')
    fireEvent.change(await screen.findByLabelText('Senha nova'), { target: { value: 'Minha-senha@1' } })
    expect(await screen.findByText(/Só letras sem acento/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Trocar senha' })).toBeDisabled()
  })

  it('criar conta libera o botão ao marcar os termos por último', async () => {
    abrir('/register')
    escrever('Como você se chama?', 'Ana Lima')
    escrever('Email', 'ana@email.com')
    escrever('Cria uma senha', 'Segredo-1@')
    expect(await screen.findByText(/Só letras sem acento/)).toBeInTheDocument()
    escrever('Cria uma senha', 'Segredo@1')
    fireEvent.click(screen.getByRole('checkbox'))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Criar conta' })).toBeEnabled())
  })
})

describe('Recuperar a senha', () => {
  beforeEach(() => vi.resetAllMocks())

  it('manda o link sem dizer se a conta existe', async () => {
    authService.forgotPassword.mockResolvedValue({})
    abrir('/forgot-password')
    escrever('Email', 'ana@email.com')
    const mandar = screen.getByRole('button', { name: 'Mandar o link' })
    fireEvent.blur(screen.getByLabelText('Email'))
    await waitFor(() => expect(mandar).toBeEnabled())
    fireEvent.click(mandar)
    expect(await screen.findByText('Link enviado')).toBeInTheDocument()
  })

  it('link vencido oferece pedir outro', async () => {
    authService.validateResetToken.mockRejectedValue(erro(400, 'Link expirado ou inválido.'))
    abrir('/reset-password/abc')
    expect(await screen.findByRole('link', { name: 'Pedir outro link' })).toHaveAttribute('href', '/forgot-password')
  })

  it('link bom deixa trocar a senha', async () => {
    authService.validateResetToken.mockResolvedValue({})
    authService.resetPassword.mockResolvedValue({})
    abrir('/reset-password/abc')
    fireEvent.change(await screen.findByLabelText('Senha nova'), { target: { value: 'Segredo@1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Trocar senha' }))
    expect(await screen.findByText('Senha trocada')).toBeInTheDocument()
    expect(authService.resetPassword).toHaveBeenCalledWith({ token: 'abc', senha: 'Segredo@1', confirmarSenha: 'Segredo@1' })
  })
})

describe('Termos e privacidade (PULSO-TASK-322)', () => {
  it.each([
    ['termos', TermsOfUse],
    ['privacidade', PrivacyPolicy],
  ])('%s: o índice cobre todas as partes e o resumo não some com o texto completo sem pedir', (_, Pagina) => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Pagina />
        </MemoryRouter>
      </ThemeProvider>
    )
    const links = screen.getByRole('navigation', { name: 'Nesta página' }).querySelectorAll('a')
    const partes = document.querySelectorAll('main section')
    expect(links).toHaveLength(partes.length)
    links.forEach((a) => expect(document.querySelector(a.getAttribute('href'))).not.toBeNull())
    partes.forEach((p) => {
      expect(p.querySelector('strong').textContent).not.toBe('')
      expect(p.querySelector('p').textContent.length).toBeGreaterThan(80)
    })
    fireEvent.click(screen.getByRole('switch', { name: /só o resumo/i }))
    expect(document.querySelector('main section p')).toBeNull()
  })
})
