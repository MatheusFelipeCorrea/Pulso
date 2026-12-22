import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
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
