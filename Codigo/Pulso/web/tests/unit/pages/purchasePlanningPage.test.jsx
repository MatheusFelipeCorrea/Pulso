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

  it('exibe botão Desvincular meta quando o item possui meta vinculada e chama desvincularMeta (PULSO-TASK-208)', async () => {
    const mockComMeta = painelMock()
    mockComMeta.itens[0].meta = {
      id: 'meta-1',
      nome: 'Meta Notebook',
      valorAtual: '1000.00',
      valorAlvo: '3000.00',
      valorRestante: '2000.00',
      percentual: 33,
      status: 'ATIVA',
    }
    purchasePlanningService.listarPainel.mockResolvedValue(mockComMeta)
    purchasePlanningService.desvincularMeta.mockResolvedValue({})

    render(<PurchasePlanningPage />)

    const unlinkBtn = await screen.findByRole('button', { name: /Desvincular meta/i })
    fireEvent.click(unlinkBtn)

    await waitFor(() => {
      expect(purchasePlanningService.desvincularMeta).toHaveBeenCalledWith('item-1')
    })
  })

  it('permite selecionar a categoria do item no formulário e envia categoria no payload (PULSO-TASK-208)', async () => {
    purchasePlanningService.criarItem.mockResolvedValue({ id: 'item-novo' })

    render(<PurchasePlanningPage />)

    const novoBtn = await screen.findByRole('button', { name: /Novo Item/i })
    fireEvent.click(novoBtn)

    const nomeInput = await screen.findByPlaceholderText(/Notebook Dell Inspiron/i)
    fireEvent.change(nomeInput, { target: { value: 'Bicicleta urbana' } })

    const valorInput = screen.getByLabelText(/Valor estimado/i)
    fireEvent.change(valorInput, { target: { value: '250000' } })

    const categoriaTrigger = screen.getByLabelText('Categoria')
    fireEvent.keyDown(categoriaTrigger, { key: 'ArrowDown' })
    fireEvent.keyDown(categoriaTrigger, { key: 'ArrowDown' })
    fireEvent.keyDown(categoriaTrigger, { key: 'Enter' })

    const submitBtn = screen.getByRole('button', { name: /Adicionar item/i })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(purchasePlanningService.criarItem).toHaveBeenCalledWith(
        expect.objectContaining({
          nome: 'Bicicleta urbana',
          categoria: 'ELETRONICOS',
        })
      )
    })
  })
})
