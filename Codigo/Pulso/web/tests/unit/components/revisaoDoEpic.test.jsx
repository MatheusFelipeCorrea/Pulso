import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CalendarMonthGrid } from '@/components/features/calendar/CalendarMonthGrid.jsx'
import { CalendarProximos } from '@/components/features/calendar/CalendarProximos.jsx'
import { GroupConversa } from '@/components/features/groups/detail/GroupConversa.jsx'
import { potesDaMeta } from '@/components/features/groups/detail/GroupDinheiro.jsx'
import { montarFila } from '@/components/features/purchase-planning/fila.js'
import { TripCambio } from '@/components/features/trips/TripCambio.jsx'
import { Toast } from '@/design-system/components/feedback/Toast/Toast.jsx'
import { definirValoresOcultos, mascararFrase } from '@/design-system/utils/valoresOcultos.js'
import { useRecurso } from '@/hooks/useGamification.js'
import { useNotificationList } from '@/hooks/useNotifications.js'
import ExpenseSplitPage from '@/pages/ExpenseSplitPage.jsx'
import GroupDetailPage from '@/pages/GroupDetailPage.jsx'
import * as expenseSplitService from '@/services/expenseSplitService.js'
import * as grupoService from '@/services/grupoService.js'
import * as moedaService from '@/services/moedaService.js'
import * as notificationService from '@/services/notificationService.js'
import { abrirTela } from '@/utils/telaSobDemanda.js'

vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }),
}))
vi.mock('@/services/grupoService.js')
vi.mock('@/services/expenseSplitService.js')
vi.mock('@/services/moedaService.js')
vi.mock('@/services/notificationService.js', async (original) => ({
  ...(await original()),
  listarNotificacoes: vi.fn(),
}))

afterEach(() => definirValoresOcultos(false))

/** Casos achados na revisão do PULSO-EPIC-028. */
describe('grupo', () => {
  const grupo = (id, nome) => ({
    id,
    nome,
    meuPapel: 'MEMBRO',
    membros: [
      { id: 'eu', nome: 'Bia', souEu: true },
      { id: 'ana', nome: 'Ana' },
    ],
    metasLista: [],
  })
  const recado = (id, usuarioId, criadoEm) => ({ id, usuarioId, nome: 'Ana', conteudo: `oi ${id}`, criadoEm })
  function Ir() {
    const navigate = useNavigate()
    return <button onClick={() => navigate('/groups/b')}>ir pro b</button>
  }
  const abrir = (em = '/groups/a') =>
    render(
      <MemoryRouter initialEntries={[em]}>
        <Ir />
        <Routes>
          <Route path="/groups/:id" element={<GroupDetailPage />} />
        </Routes>
      </MemoryRouter>
    )

  beforeEach(() => {
    grupoService.buscarGrupo.mockImplementation(async (id) => {
      if (id === 'b') throw new Error('rede')
      return grupo('a', 'Casa da Ana')
    })
    grupoService.listarMensagensGrupo.mockResolvedValue({ mensagens: [], paginas: 1 })
  })

  it('ir de um grupo pra outro não deixa o primeiro na tela', async () => {
    abrir()
    await screen.findByRole('heading', { name: 'Casa da Ana' })
    fireEvent.click(screen.getByText('ir pro b'))
    expect(await screen.findByText('Não consegui abrir o grupo')).toBeInTheDocument()
    expect(screen.queryByText('Casa da Ana')).toBeNull()
  })

  it('conta as mensagens novas também sem tempo real, menos as da própria pessoa', async () => {
    const velha = recado('1', 'ana', '2026-12-30T10:00:00.000Z')
    grupoService.listarMensagensGrupo.mockResolvedValueOnce({ mensagens: [velha], paginas: 1 }).mockResolvedValue({
      mensagens: [velha, recado('2', 'ana', '2026-12-30T11:00:00.000Z'), recado('3', 'eu', '2026-12-30T12:00:00.000Z')],
      paginas: 1,
    })
    abrir()
    expect(await screen.findByRole('button', { name: 'Conversa, 1 nova' }, { timeout: 5000 })).toBeInTheDocument()
  }, 8000)

  it('o que foi escrito durante o envio fica no campo, e a falha devolve o texto', async () => {
    let falhar
    const onSend = vi.fn(() => new Promise((_, rejeitar) => (falhar = rejeitar)))
    render(<GroupConversa onSend={onSend} />)
    const campo = screen.getByLabelText('Escrever mensagem')
    fireEvent.change(campo, { target: { value: 'um' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensagem' }))
    expect(campo).toHaveValue('')
    fireEvent.change(campo, { target: { value: 'dois' } })
    await act(async () => falhar(new Error('rede')))
    expect(campo).toHaveValue('um dois')
  })

  it('quem pôs a parte arredondada não fica devendo zero', () => {
    const membros = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
    const [ana] = potesDaMeta({ valorAlvo: 100, aportesPorMembro: [{ usuarioId: 'a', total: '33.33' }] }, membros)
    expect(ana.falta).toBe(0)
  })
})

describe('dividir despesas', () => {
  beforeEach(() => {
    expenseSplitService.listarAtivas.mockResolvedValue([])
    expenseSplitService.obterResumo.mockRejectedValue(new Error('rede'))
  })

  it('histórico que falha não vira "nunca dividiu nada"', async () => {
    expenseSplitService.listarHistorico.mockRejectedValue(new Error('rede'))
    render(<ExpenseSplitPage />, { wrapper: MemoryRouter })
    expect(await screen.findByText('Não consegui abrir suas divisões')).toBeInTheDocument()
    expect(screen.queryByText('Racha a primeira conta')).toBeNull()
  })

  it('resumo que falha não mostra zero', async () => {
    expenseSplitService.listarHistorico.mockResolvedValue({ divisoes: [], total: 3, paginas: 1, pagina: 1 })
    render(<ExpenseSplitPage />, { wrapper: MemoryRouter })
    expect(await screen.findByText('Não consegui somar agora.')).toBeInTheDocument()
    expect(screen.queryByText(/Te devem R\$/)).toBeNull()
  })
})

describe('não lidas', () => {
  it('ler tudo que tá na tela busca o resto, e ver mais não pula nenhum', async () => {
    let naoLidas = Array.from({ length: 5 }, (_, i) => ({ id: `n${i}`, read: false }))
    notificationService.listarNotificacoes.mockImplementation(async ({ limite, pagina }) => ({
      notificacoes: naoLidas.slice((pagina - 1) * limite, pagina * limite),
      pagina,
      paginas: Math.max(1, Math.ceil(naoLidas.length / limite)),
      total: naoLidas.length,
    }))
    const { result } = renderHook(() => useNotificationList({ lida: false, limite: 2 }))
    const ids = () => result.current.notificacoes.map((n) => n.id)
    const ler = (...lidos) =>
      act(async () => {
        naoLidas = naoLidas.filter((n) => !lidos.includes(n.id))
        window.dispatchEvent(new CustomEvent(notificationService.AVISO_LIDO, { detail: { ids: lidos } }))
      })
    await waitFor(() => expect(ids()).toEqual(['n0', 'n1']))
    await ler('n0')
    await act(async () => result.current.loadMore())
    await waitFor(() => expect(ids()).toEqual(['n1', 'n2']))
    await ler('n1', 'n2')
    await waitFor(() => expect(ids()).toEqual(['n3', 'n4']))
  })
})

describe('valores ocultos', () => {
  it('o calendário e as frases da IA também escondem', () => {
    definirValoresOcultos(true)
    const { container } = render(
      <CalendarMonthGrid
        monthDate={new Date(2026, 11, 10)}
        selectedDate={new Date(2026, 11, 10)}
        dias={{ '2026-12-10': { receitas: 1234.5, despesas: 0, temReceita: true } }}
      />
    )
    expect(container.textContent).not.toMatch(/1,2/)
    expect(mascararFrase('Gastou R$ 1.234,50 em mercado, R$ 20 a mais.')).toBe(
      'Gastou R$ •••• em mercado, R$ •••• a mais.'
    )
  })
})

describe('dinheiro e planos', () => {
  it('calendário carregando não diz que não há conta', () => {
    render(<CalendarProximos loading />)
    expect(screen.queryByText('Nenhuma conta à vista')).toBeNull()
  })

  it('a mesma meta não paga dois desejos', () => {
    const meta = { id: 'm', valorAtual: 1000 }
    const fila = montarFila(
      [
        { id: 1, valorEstimado: 1000, meta },
        { id: 2, valorEstimado: 1000, meta },
      ],
      500
    )
    expect(fila.map((f) => f.daqui)).toEqual([0, 2])
  })

  it('câmbio nunca fica com a mesma moeda dos dois lados', async () => {
    moedaService.obterHistorico.mockResolvedValue({ pontos: [] })
    moedaService.listarCotacoes.mockResolvedValue({ cotacoes: [] })
    const catalog = ['BRL', 'USD', 'EUR'].map((code) => ({ code, name: code, symbol: code }))
    const { rerender } = render(<TripCambio catalog={catalog} estrangeira="USD" />)
    fireEvent.click(screen.getByRole('button', { name: /BRL/ }))
    fireEvent.click(await screen.findByRole('option', { name: /EUR/ }))
    expect(screen.getByRole('button', { name: /EUR/ })).toBeInTheDocument()
    await act(async () => rerender(<TripCambio catalog={catalog} estrangeira="EUR" />))
    expect(screen.getAllByRole('button', { name: /EUR/ })).toHaveLength(1)
    expect(screen.getByRole('button', { name: /BRL/ })).toBeInTheDocument()
  })
})

describe('base', () => {
  it('trocar o filtro não mostra o dado do filtro anterior', async () => {
    const { result, rerender } = renderHook(
      ({ q }) =>
        useRecurso(() => (q === 'semana' ? Promise.resolve('semana') : Promise.reject(new Error())), 'falhou', q),
      { initialProps: { q: 'semana' } }
    )
    await waitFor(() => expect(result.current.dados).toBe('semana'))
    rerender({ q: 'geral' })
    expect(result.current.dados).toBeNull()
    await waitFor(() => expect(result.current.erro).toBe('falhou'))
  })

  it('sem internet a tela espera a conexão em vez de recarregar', async () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const recarregar = vi.fn()
    const importar = vi.fn().mockRejectedValueOnce(new Error('rede')).mockResolvedValue({ default: 1 })
    const pedido = abrirTela(importar, recarregar)
    await act(async () => {})
    online.mockRestore()
    window.dispatchEvent(new Event('online'))
    await expect(pedido).resolves.toEqual({ default: 1 })
    expect(recarregar).not.toHaveBeenCalled()
  })

  it('o aviso fecha mesmo se o mouse sair da janela', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    const { container } = render(<Toast id="1" type="info" title="Oi" duration={1000} onClose={onClose} />)
    fireEvent.mouseEnter(container.firstChild)
    fireEvent.mouseLeave(container.firstChild)
    for (let i = 0; i < 5; i += 1) act(() => vi.advanceTimersByTime(1000))
    expect(onClose).toHaveBeenCalled()
    vi.useRealTimers()
  })
})
