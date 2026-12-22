import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PurchasePlanningPage from '@/pages/PurchasePlanningPage.jsx'
import * as purchasePlanningService from '@/services/purchasePlanningService.js'

vi.mock('@/services/purchasePlanningService.js', () => ({
  listarPainel: vi.fn(),
  criarItem: vi.fn(),
  editarItem: vi.fn(),
  excluirItem: vi.fn(),
  vincularMeta: vi.fn(),
  desvincularMeta: vi.fn(),
  marcarComprado: vi.fn(),
  resolverImagem: vi.fn(),
  enviarImagemItem: vi.fn(),
}))

vi.mock('@/services/metaService.js', () => ({
  buscarMetas: vi.fn().mockResolvedValue({ metas: [] }),
}))

vi.mock('@/components/badges/iconRegistry.jsx', () => ({
  resolveBadgeIcon: () => null,
}))

const toastSuccess = vi.fn()
const toastError = vi.fn()

vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => ({
    success: toastSuccess,
    error: toastError,
  }),
}))

const painelMock = () => ({
  resumo: {
    totalValor: '3000.00',
    totalItens: 1,
    mediaImpactoRenda: 5,
    totalImpactoRenda: 5,
    rendaMensal: '5000.00',
    sobraMensal: '1500.00',
    categorias: {},
    dicas: [],
  },
  itens: [
    {
      id: 'item-1',
      nome: 'Notebook',
      valorEstimado: '3000.00',
      prioridade: 'ALTA',
      categoria: 'ELETRONICOS',
      categoriaLabel: 'Eletrônicos',
      simularParcelas: true,
      parcelas: 12,
      status: 'DESEJADO',
      mesesParaComprar: 2,
      simulacoes: [],
      meta: null,
    },
  ],
  comprados: [],
})

describe(
  'PurchasePlanningPage — opção de registrar despesa no Comprei! (PULSO-TASK-207)',
  { timeout: 15000 },
  () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Element.prototype.scrollIntoView = vi.fn()
    purchasePlanningService.listarPainel.mockResolvedValue(painelMock())
    purchasePlanningService.marcarComprado.mockResolvedValue({})
  })

  it('mantém o registro automático de despesa habilitado por padrão', async () => {
    render(<PurchasePlanningPage />)

    const buyCardBtn = await screen.findByRole('button', { name: /Comprei!/i })
    fireEvent.click(buyCardBtn)

    expect(await screen.findByText('Registrar compra?')).toBeInTheDocument()
    const toggle = screen.getByRole('switch', { name: /Registrar despesa automaticamente/i })
    expect(toggle).toHaveAttribute('aria-checked', 'true')

    const buttons = screen.getAllByRole('button', { name: /Comprei!/i })
    fireEvent.click(buttons[buttons.length - 1])

    await waitFor(() => {
      expect(purchasePlanningService.marcarComprado).toHaveBeenCalledWith('item-1', {
        registrarTransacao: true,
      })
    })
  })

  it('permite confirmar a compra sem registrar despesa quando o usuário desativa a opção', async () => {
    render(<PurchasePlanningPage />)

    const buyCardBtn = await screen.findByRole('button', { name: /Comprei!/i })
    fireEvent.click(buyCardBtn)

    const toggle = await screen.findByRole('switch', {
      name: /Registrar despesa automaticamente/i,
    })
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'false')

    const buttons = screen.getAllByRole('button', { name: /Comprei!/i })
    fireEvent.click(buttons[buttons.length - 1])

    await waitFor(() => {
      expect(purchasePlanningService.marcarComprado).toHaveBeenCalledWith('item-1', {
        registrarTransacao: false,
      })
    })
  })
})
