import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import BudgetPage from '@/pages/BudgetPage.jsx'
import * as budgetService from '@/services/budgetService.js'

const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))
vi.mock('@/services/budgetService.js', () => ({
  obterStatusOrcamento: vi.fn(),
  salvarOrcamentos: vi.fn(),
  copiarOrcamento: vi.fn(),
}))

const vazio = {
  resumo: { orcamentoTotal: 0, gastoTotal: 0, restanteTotal: 0, percentualUsado: 0 },
  rendaMensalPlanejada: 4000,
  categorias: [],
  categoriasSemOrcamento: [],
}
const abrir = (url = '/budget') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <BudgetPage />
    </MemoryRouter>
  )

describe('BudgetPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    budgetService.obterStatusOrcamento.mockResolvedValue(vazio)
  })

  it('abre o mês da URL e ignora um mês inválido', async () => {
    const { unmount } = abrir('/budget?mes=2026-03')
    await waitFor(() => expect(budgetService.obterStatusOrcamento).toHaveBeenCalledWith('2026-03', expect.anything()))
    unmount()
    abrir('/budget?mes=abc')
    await waitFor(() => expect(budgetService.obterStatusOrcamento).toHaveBeenCalledTimes(2))
    expect(budgetService.obterStatusOrcamento.mock.calls[1][0]).toMatch(/^\d{4}-\d{2}$/)
  })

  it('repete os limites do mês anterior', async () => {
    budgetService.copiarOrcamento.mockResolvedValue({ quantidadeCopiada: 3 })
    abrir('/budget?mes=2026-01')
    await userEvent.click(await screen.findByRole('button', { name: 'Usar os do mês passado' }))
    expect(budgetService.copiarOrcamento).toHaveBeenCalledWith({
      mesOrigem: expect.stringContaining('2025-12'),
      mesDestino: expect.stringContaining('2026-01'),
    })
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Copiei 3 limites'))
    expect(budgetService.obterStatusOrcamento).toHaveBeenCalledTimes(2)
  })

  it('quando o mês anterior também não tinha limite, explica sem tratar como erro', async () => {
    budgetService.copiarOrcamento.mockRejectedValue({ response: { status: 404 } })
    abrir()
    await userEvent.click(await screen.findByRole('button', { name: 'Usar os do mês passado' }))
    await waitFor(() => expect(toast.info).toHaveBeenCalled())
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('se a busca falha, não mostra zeros e deixa tentar de novo', async () => {
    budgetService.obterStatusOrcamento.mockRejectedValueOnce(new Error('rede'))
    abrir()
    await userEvent.click(await screen.findByRole('button', { name: /Tentar/ }))
    expect(await screen.findByText('Esse mês ainda não tem limite')).toBeInTheDocument()
  })
})
