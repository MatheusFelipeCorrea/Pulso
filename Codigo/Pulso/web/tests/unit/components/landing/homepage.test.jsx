import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import LandingPage from '@/pages/LandingPage.jsx'
import { PublicHeader } from '@/components/features/landing/PublicHeader.jsx'
import { LandingMobile } from '@/components/features/landing/LandingSections.jsx'
import {
  FEATURE_GROUPS,
  FEATURES,
  FOOTER_LINKS,
  getAppDownloads,
  NAV_LINKS,
} from '@/components/features/landing/landingData.js'

vi.mock('@/store/hooks', () => ({
  useAppSelector: (selector) => selector({ auth: { isAuthenticated: false, sessionChecked: true } }),
  useAppDispatch: () => vi.fn(),
}))

const abrir = (el, path = '/') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>{el}</MemoryRouter>
    </ThemeProvider>
  )

describe('homepage, conteúdo (PULSO-TASK-320)', { timeout: 20000 }, () => {
  it('menu e rodapé apontam para partes que existem', () => {
    abrir(<LandingPage />)
    for (const id of [...NAV_LINKS.map((l) => l.id), ...FOOTER_LINKS.navegacao.map((l) => l.href.slice(1))]) {
      expect(document.getElementById(id)?.tagName, id).toBe('SECTION')
    }
  })

  it('leva ao cadastro e à entrada, sem depoimento, número de usuários nem link para o design system', () => {
    abrir(<LandingPage />)
    for (const link of screen.getAllByRole('link', { name: /^criar conta/i })) {
      expect(link).toHaveAttribute('href', '/register')
    }
    for (const link of screen.getAllByRole('link', { name: 'Entrar' })) expect(link).toHaveAttribute('href', '/login')
    expect(document.body.textContent).not.toMatch(/mil usuários|usuários (já|confiam)|depoimento|5\.000 usuários/i)
    expect(document.querySelector('a[href="/design-system"]')).toBeNull()
  })

  it('só mostra módulo que já existe, um assunto por vez', () => {
    const futuros = /cartões|veículos|casa$|mercado|investimento/i
    expect(FEATURES.filter((f) => futuros.test(f.title))).toEqual([])
    for (const { id } of FEATURE_GROUPS) expect(FEATURES.some((f) => f.grupo === id), id).toBe(true)

    abrir(<LandingPage />)
    fireEvent.click(screen.getByRole('button', { name: 'Planejar' }))
    expect(screen.getByRole('tab', { name: 'Metas' })).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(screen.getByRole('tablist', { name: 'Telas' }), { key: 'ArrowDown' })
    expect(screen.getByRole('tab', { name: 'Viagens' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Viagens' })).toHaveTextContent('Da ideia até o embarque')
  })

  it('separa o vale do dinheiro e mostra a diferença', () => {
    abrir(<LandingPage />)
    expect(screen.getByText(/De verdade, você tem/)).toHaveTextContent('620,00')
    fireEvent.click(screen.getByRole('radio', { name: 'Tudo somado' }))
    expect(screen.getByText(/Parece que você tem/)).toHaveTextContent('1.630,00')
  })
})

describe('homepage, mês de exemplo', { timeout: 20000 }, () => {
  afterEach(() => vi.useRealTimers())
  const regua = () => screen.getByRole('slider', { name: 'Dia do mês' })

  it('arrastar ou tocar num acontecimento muda o dia e o valor', () => {
    abrir(<LandingPage />)
    expect(regua().getAttribute('aria-valuetext')).toMatch(/Dia 5, A bolsa caiu, livre R\$\s*2\.164/)
    fireEvent.change(regua(), { target: { value: '8' } })
    expect(screen.getByText('Depois de "aluguel"')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Dia 31, Fechou o mês' }))
    expect(screen.getByText(/Livre pra usar/)).toHaveTextContent('770')
  })

  it('o mês só passa sozinho quando a pessoa pede, e para no dia 31', () => {
    vi.useFakeTimers()
    abrir(<LandingPage />)
    act(() => vi.advanceTimersByTime(2000))
    expect(regua()).toHaveValue('5')
    fireEvent.click(screen.getByRole('button', { name: 'Ver o mês passar' }))
    act(() => vi.advanceTimersByTime(330 * 40))
    expect(regua()).toHaveValue('31')
    expect(screen.getByRole('button', { name: 'Ver de novo' })).toBeInTheDocument()
  })
})

describe('topo das páginas abertas (PULSO-TASK-221 / RF-085)', { timeout: 20000 }, () => {
  it('menu do celular abre, fecha ao escolher e com Esc', () => {
    abrir(<PublicHeader />)
    const abrirMenu = () => fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }))
    abrirMenu()
    const menu = screen.getByRole('navigation', { name: 'Menu mobile' })
    expect(within(menu).getByRole('link', { name: 'Entrar na minha conta' })).toHaveAttribute('href', '/login')
    fireEvent.click(within(menu).getByRole('button', { name: NAV_LINKS[0].label }))
    expect(screen.queryByRole('navigation', { name: 'Menu mobile' })).not.toBeInTheDocument()
    abrirMenu()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('navigation', { name: 'Menu mobile' })).not.toBeInTheDocument()
  })

  it('fora da homepage os itens levam até lá e a página atual fica marcada', () => {
    abrir(<PublicHeader activeAuth="login" />, '/login')
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    for (const { id, label } of NAV_LINKS) {
      expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('href', `/#${id}`)
    }
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('aria-current', 'page')
  })

  it('troca o tema', () => {
    abrir(<PublicHeader />)
    fireEvent.click(screen.getByRole('button', { name: 'Usar tema escuro' }))
    expect(document.documentElement).toHaveClass('dark')
    fireEvent.click(screen.getByRole('button', { name: 'Usar tema claro' }))
    expect(document.documentElement).not.toHaveClass('dark')
  })
})

describe('baixar o app (PULSO-TASK-220 / PRD-05)', () => {
  const comApk = { VITE_ANDROID_APK_URL: '/downloads/pulso-android.apk', VITE_ANDROID_APK_VERSION: '1.2.0' }

  it('sem APK publicado não promete download', () => {
    expect(getAppDownloads({})).toEqual([])
    abrir(<LandingMobile downloads={[]} />)
    expect(screen.queryByRole('link', { name: /baixar/i })).not.toBeInTheDocument()
    expect(screen.getByText(/app Android está a caminho/i)).toBeInTheDocument()
  })

  it('com APK publicado mostra só o botão Android', () => {
    abrir(<LandingMobile downloads={getAppDownloads(comApk)} />)
    const link = screen.getByRole('link', { name: /baixar para android/i })
    expect(link).toHaveAttribute('href', '/downloads/pulso-android.apk')
    expect(link).toHaveAttribute('download', 'pulso-android.apk')
    expect(link).toHaveTextContent('versão 1.2.0')
  })

  it('ignora endereço de APK com esquema inválido', () => {
    expect(getAppDownloads({ VITE_ANDROID_APK_URL: 'javascript:alert(1)' })).toEqual([])
    expect(getAppDownloads({ VITE_ANDROID_APK_URL: '//evil.com/app.apk' })).toEqual([])
    expect(getAppDownloads({ VITE_ANDROID_APK_URL: 'https://cdn.exemplo.com/pulso.apk' })).toHaveLength(1)
  })
})
