import { StrictMode } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CalendarPage from '@/pages/CalendarPage.jsx'
import * as calendarService from '@/services/calendarService.js'

vi.mock('@/services/calendarService.js', () => ({
  obterVisaoMes: vi.fn().mockResolvedValue({ resumo: null, dias: {}, proximosVencimentos: [] }),
  obterDetalheDia: vi.fn().mockResolvedValue({
    transacoes: [],
    lembretes: [],
    totais: { receitas: 0, despesas: 0, saldo: 0 },
    recebimentosFixos: [],
  }),
  obterStatusGoogle: vi.fn().mockResolvedValue({ conectado: false }),
  obterPendentesSyncGoogle: vi.fn().mockResolvedValue({}),
  obterUrlGoogle: vi.fn(),
  desconectarGoogle: vi.fn(),
  sincronizarPendentesGoogle: vi.fn(),
}))

vi.mock('@/services/reminderService.js', () => ({}))

const { toastMock } = vi.hoisted(() => ({
  toastMock: { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() },
}))
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => toastMock,
}))

const ultimaOpcao = (fn) => fn.mock.calls.at(-1)[1]

describe('CalendarPage — filtro de lembretes (RN-100, PULSO-TASK-192)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('carrega só lembretes futuros por padrão e o toggle inclui vencidos e pagos', async () => {
    render(
      <MemoryRouter>
        <CalendarPage />
      </MemoryRouter>
    )

    await waitFor(() => expect(calendarService.obterVisaoMes).toHaveBeenCalled())
    await waitFor(() => expect(calendarService.obterDetalheDia).toHaveBeenCalled())
    expect(ultimaOpcao(calendarService.obterVisaoMes).incluirHistorico).toBe(false)
    expect(ultimaOpcao(calendarService.obterDetalheDia).incluirHistorico).toBe(false)

    fireEvent.click(screen.getByRole('switch', { name: 'Mostrar vencidos e pagos' }))

    await waitFor(() =>
      expect(ultimaOpcao(calendarService.obterVisaoMes).incluirHistorico).toBe(true)
    )
    await waitFor(() =>
      expect(ultimaOpcao(calendarService.obterDetalheDia).incluirHistorico).toBe(true)
    )
  })
})

function LocationProbe() {
  const location = useLocation()
  return <span data-testid="location-search">{location.search}</span>
}

describe('CalendarPage — retorno do Google com falha (PULSO-TASK-233)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const renderComUrl = (url) =>
    render(
      <StrictMode>
        <MemoryRouter initialEntries={[url]}>
          <CalendarPage />
          <LocationProbe />
        </MemoryRouter>
      </StrictMode>
    )

  it('mostra um único toast de erro e limpa o parâmetro google da URL', async () => {
    renderComUrl('/calendar?google=error&mes=2026-12')

    await waitFor(() =>
      expect(toastMock.error).toHaveBeenCalledWith(
        'Não foi possível conectar ao Google Agenda. Tente novamente.'
      )
    )
    await waitFor(() =>
      expect(screen.getByTestId('location-search').textContent).toBe('?mes=2026-12')
    )
    expect(
      toastMock.error.mock.calls.filter(([msg]) => msg.includes('conectar ao Google Agenda'))
    ).toHaveLength(1)
    expect(toastMock.success).not.toHaveBeenCalled()
  })

  it('não mostra o aviso de falha sem o parâmetro', async () => {
    renderComUrl('/calendar')

    await waitFor(() => expect(calendarService.obterVisaoMes).toHaveBeenCalled())
    expect(toastMock.error).not.toHaveBeenCalledWith(
      'Não foi possível conectar ao Google Agenda. Tente novamente.'
    )
  })
})
