import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import WeeklyReviewPage from '@/pages/WeeklyReviewPage.jsx'
import * as weeklyReviewService from '@/services/weeklyReviewService.js'

vi.mock('@/services/weeklyReviewService.js')
vi.mock('@/hooks/useTransactionFilterOptions.js', () => ({
  useTransactionFilterOptions: () => ({ data: { categorias: [], tags: [] }, reload: vi.fn() }),
}))
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn() }),
}))

const revisao = (extra = {}) => ({
  semana: { inicio: '2026-12-21', fim: '2026-12-27' },
  resumo: { receitas: 100, despesas: 50, saldo: 50, despesasSemanaAnterior: 25, topCategorias: [] },
  transacoes: [
    {
      id: 't1',
      tipo: 'DESPESA',
      valor: '50.00',
      descricao: 'Mercado',
      data: '2026-12-22T12:00:00.000Z',
      recurso: 'DINHEIRO',
      categoria: { nome: 'Alimentação', cor: '#000000', icone: 'Tag' },
      confirmada: false,
    },
  ],
  total: 1,
  confirmadas: 0,
  concluidaEm: null,
  ...extra,
})

const renderizar = () =>
  render(
    <MemoryRouter>
      <WeeklyReviewPage />
    </MemoryRouter>
  )

describe('WeeklyReviewPage (RF-144)', () => {
  beforeEach(() => vi.resetAllMocks())

  it('mostra o resumo e confirma um lançamento', async () => {
    weeklyReviewService.obterRevisao.mockResolvedValue(revisao())
    weeklyReviewService.confirmarTransacoes.mockResolvedValue(revisao({ confirmadas: 1 }))
    renderizar()

    expect(await screen.findByText('Mercado')).toBeInTheDocument()
    expect(screen.getByText('100% a mais que na semana anterior')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar Mercado' }))

    expect(weeklyReviewService.confirmarTransacoes).toHaveBeenCalledWith('2026-12-21', ['t1'])
    await waitFor(() => expect(screen.getByText('1 de 1 confirmadas')).toBeInTheDocument())
  })

  it('avisa quando não há o que revisar', async () => {
    weeklyReviewService.obterRevisao.mockResolvedValue(revisao({ transacoes: [], total: 0 }))
    renderizar()

    expect(await screen.findByText('Nada para revisar nesta semana')).toBeInTheDocument()
  })

  it('oferece tentar de novo quando a API falha', async () => {
    weeklyReviewService.obterRevisao.mockRejectedValue(new Error('x'))
    renderizar()

    expect(await screen.findByText('Não foi possível carregar a revisão')).toBeInTheDocument()
  })
})
