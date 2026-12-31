import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { quandoFoi, separarPorDia } from '@/components/features/notifications/avisos.js'
import { DangerZone } from '@/components/features/profile/DangerZone.jsx'
import { SecurityCard } from '@/components/features/profile/SecurityCard.jsx'
import { SessionsCard } from '@/components/features/profile/SessionsCard.jsx'
import { ModulosSection } from '@/components/features/settings/ModulosSection.jsx'
import { buscarSecoes } from '@/components/features/settings/secoes.js'
import { tirarEscondidos } from '@/components/layouts/Sidebar/useSidebarState.js'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import { SIDEBAR_NAV } from '@/config/sidebarNavigation.js'
import NotificationsPage from '@/pages/NotificationsPage.jsx'
import SettingsPage from '@/pages/SettingsPage.jsx'
import * as notificationService from '@/services/notificationService.js'
import * as perfilService from '@/services/perfilService.js'

vi.mock('@/services/perfilService.js')
vi.mock('@/hooks/useRealtime.js', () => ({ useSocketConnected: () => true, useSocketEvent: () => {} }))
vi.mock('@/services/notificationService.js', async (original) => ({
  ...(await original()),
  listarNotificacoes: vi.fn(),
  contarNaoLidas: vi.fn(),
  marcarComoLida: vi.fn(),
  marcarTodasLidas: vi.fn(),
}))
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => {
  const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn() }
  return { useToast: () => toast }
})
vi.mock('@/store/hooks', () => ({
  useAppSelector: (f) => f({ auth: { user: { id: 'u1', modoUso: 'CLT' } } }),
  useAppDispatch: () => vi.fn(),
}))

const Onde = () => <output data-testid="onde">{useLocation().pathname}</output>
const abrir = (rota) =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[rota]}>
        <Routes>
          <Route path="/settings/:secao?" element={<SettingsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="*" element={null} />
        </Routes>
        <Onde />
      </MemoryRouter>
    </ThemeProvider>
  )

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
})

describe('Configurações', () => {
  it('a busca acha pelo nome, pelo resumo e por outra palavra, sem acento', () => {
    const ids = (t) => buscarSecoes(t).map((s) => s.id)
    expect(ids('senha')).toEqual(['seguranca'])
    expect(ids('modo noturno')).toEqual(['aparencia'])
    expect(ids('salario')).toEqual(['receitas'])
    expect(ids('zzz')).toEqual([])
  })

  it('digitar filtra os cartões e o cartão leva ao assunto', async () => {
    abrir('/settings')
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(8)
    await userEvent.type(screen.getByRole('searchbox'), 'tema')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    await userEvent.click(screen.getByRole('link', { name: /Aparência/ }))
    expect(screen.getByTestId('onde')).toHaveTextContent('/settings/aparencia')
    expect(screen.getByRole('button', { name: /Escuro/ })).toBeInTheDocument()
  })

  it('endereço que não existe volta pro começo', () => {
    abrir('/settings/nada-disso')
    expect(screen.getByTestId('onde')).toHaveTextContent(/^\/settings$/)
  })

  it('o que você usa: desligar tira do menu, guarda, e o grupo vazio some junto', async () => {
    render(<ModulosSection />)
    await userEvent.click(screen.getByRole('switch', { name: 'Viagens no menu' }))
    expect(screen.getByRole('switch', { name: 'Viagens no menu' })).not.toBeChecked()
    const [chave] = Object.keys(localStorage).filter((k) => k.startsWith('pulso-menu-escondidos'))
    expect(JSON.parse(localStorage.getItem(chave))).toEqual(['viagens'])

    const ids = (menu) => menu.flatMap((i) => [i.id, ...(i.children ?? []).map((c) => c.id)])
    expect(ids(tirarEscondidos(SIDEBAR_NAV, ['viagens']))).not.toContain('viagens')
    const semPessoas = ids(tirarEscondidos(SIDEBAR_NAV, ['divisao', 'dividas', 'grupos']))
    expect(semPessoas).not.toContain('pessoas')
    expect(semPessoas).toContain('dashboard')
  })
})

describe('Perfil', () => {
  const excluir = (perfil) => {
    render(
      <MemoryRouter>
        <DangerZone perfil={perfil} />
      </MemoryRouter>
    )
    return userEvent.click(screen.getByRole('button', { name: 'Excluir minha conta' }))
  }

  it('excluir a conta pede a senha', async () => {
    perfilService.excluirConta.mockRejectedValue({ response: { data: { message: 'Senha incorreta' } } })
    await excluir({ temSenha: true })
    expect(screen.getByRole('button', { name: 'Excluir de vez' })).toBeDisabled()
    await userEvent.type(screen.getByLabelText('Sua senha, pra confirmar'), 'errada')
    await userEvent.click(screen.getByRole('button', { name: 'Excluir de vez' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Senha incorreta')
    expect(perfilService.excluirConta).toHaveBeenCalledWith({ senha: 'errada' })
  })

  it('sem senha, só libera com EXCLUIR escrito igual', async () => {
    await excluir({ temSenha: false })
    const campo = screen.getByLabelText('Escreve EXCLUIR pra confirmar')
    await userEvent.type(campo, 'excluir')
    expect(screen.getByRole('button', { name: 'Excluir de vez' })).toBeDisabled()
    await userEvent.clear(campo)
    await userEvent.type(campo, 'EXCLUIR')
    expect(screen.getByRole('button', { name: 'Excluir de vez' })).toBeEnabled()
  })

  it('quem só tem Google não desconecta antes de criar senha', () => {
    render(<SecurityCard perfil={{ temSenha: false, googleConectado: true }} />)
    expect(screen.getByRole('button', { name: 'Desconectar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Criar senha' })).toBeEnabled()
  })

  it('aparelhos: este não tem sair, e a lista grande abre aos poucos', async () => {
    const sessao = (i) => ({
      id: `s${i}`,
      navegador: `Nav ${i}`,
      sistema: 'Linux',
      atual: i === 3,
      ultimoAcesso: '2026-12-01T12:00:00Z',
    })
    perfilService.listarSessoes.mockResolvedValue([0, 1, 2, 3, 4, 5].map(sessao))
    perfilService.encerrarSessao.mockResolvedValue()
    render(<SessionsCard />)
    expect(await screen.findByText('Nav 3 no Linux')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sair de Nav 3 no Linux' })).not.toBeInTheDocument()
    expect(screen.queryByText('Nav 5 no Linux')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver mais 2' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sair de Nav 5 no Linux' }))
    expect(perfilService.encerrarSessao).toHaveBeenCalledWith('s5')
  })
})

describe('Notificações', () => {
  const hoje = new Date(2026, 11, 31, 15)
  const aviso = (id, dias, extra) => ({
    id,
    type: 'ORCAMENTO_ESTOURADO',
    title: `Aviso ${id}`,
    description: 'Texto',
    timestamp: new Date(2026, 11, 31 - dias, 12).toISOString(),
    read: false,
    ...extra,
  })

  it('separa por dia sem parte vazia e fala o tempo', () => {
    const partes = separarPorDia([aviso('a', 0), aviso('b', 1), aviso('c', 5), aviso('d', 20)], hoje)
    expect(partes.map((p) => p.titulo)).toEqual(['Hoje', 'Ontem', 'Últimos sete dias', 'Antes disso'])
    expect(separarPorDia([aviso('b', 1)], hoje)).toHaveLength(1)
    expect(quandoFoi(new Date(hoje - 5000), hoje)).toBe('Agora')
    expect(quandoFoi(aviso('b', 1).timestamp, hoje)).toBe('Ontem, 12:00')
    expect(quandoFoi('lixo', hoje)).toBe('')
  })

  const lista = (notificacoes) => ({ notificacoes, total: notificacoes.length, paginas: 1, pagina: 1 })

  it('a ação leva ao lugar certo e marca como lido', async () => {
    notificationService.contarNaoLidas.mockResolvedValue({ quantidade: 1 })
    notificationService.listarNotificacoes.mockResolvedValue(lista([aviso('a', 0)]))
    notificationService.marcarComoLida.mockResolvedValue()
    abrir('/notifications')
    await userEvent.click(await screen.findByRole('button', { name: 'Resolver: Aviso a' }))
    expect(notificationService.marcarComoLida).toHaveBeenCalledWith('a')
    expect(screen.getByTestId('onde')).toHaveTextContent('/budget')
  })

  it('"não lidas" filtra no servidor; lido não oferece marcar', async () => {
    notificationService.contarNaoLidas.mockResolvedValue({ quantidade: 1 })
    notificationService.listarNotificacoes.mockResolvedValue(lista([aviso('a', 0), aviso('b', 0, { read: true })]))
    abrir('/notifications')
    expect(await screen.findByRole('button', { name: 'Marcar como lido: Aviso a' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Marcar como lido: Aviso b' })).not.toBeInTheDocument()
    expect(notificationService.listarNotificacoes.mock.calls[0][0].lida).toBeNull()
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Quais avisos' })).getByRole('button', { name: 'Não lidas 1' })
    )
    await waitFor(() => expect(notificationService.listarNotificacoes.mock.calls.at(-1)[0].lida).toBe(false))
  })

  it('busca que falha não parece vazio', async () => {
    notificationService.contarNaoLidas.mockResolvedValue({ quantidade: 0 })
    notificationService.listarNotificacoes.mockRejectedValue(new Error('x'))
    abrir('/notifications')
    expect(await screen.findByText('Não consegui abrir os avisos')).toBeInTheDocument()
    expect(screen.queryByText('Nada por aqui ainda')).not.toBeInTheDocument()
  })
})
