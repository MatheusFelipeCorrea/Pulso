import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ExpenseSplitPage from '@/pages/ExpenseSplitPage.jsx'
import { ExpenseSplitDetailsModal } from '@/components/features/expense-split/ExpenseSplitDetailsModal.jsx'
import * as expenseSplitService from '@/services/expenseSplitService.js'

const divisao = {
  id: 'd1',
  titulo: 'Jantar',
  valorTotal: 100,
  tipo: 'IGUAL',
  status: 'ATIVA',
  data: '2026-12-01T12:00:00.000Z',
  quitadaEm: null,
  participantes: [
    { id: 'p-voce', nome: 'Você', valor: 50, status: 'PAGO', pagouAConta: true, ehOrganizador: true },
    {
      id: 'p1',
      nome: 'João',
      valor: 50,
      status: 'PAGO',
      pagouAConta: false,
      ehOrganizador: false,
      dataPagamento: '2026-12-02T12:00:00.000Z',
    },
  ],
}

vi.mock('@/services/expenseSplitService.js', () => ({
  obterResumo: vi.fn(),
  listarAtivas: vi.fn(),
  listarHistorico: vi.fn(),
  desmarcarParticipantePago: vi.fn(),
  marcarParticipantePago: vi.fn(),
  criarDivisao: vi.fn(),
  atualizarDivisao: vi.fn(),
  excluirDivisao: vi.fn(),
  criarLembreteCobranca: vi.fn(),
}))

vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }),
}))

describe('Desfazer pagamento pela UI (PULSO-TASK-197)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    expenseSplitService.obterResumo.mockResolvedValue({ meDevem: 0, euDevo: 0, saldo: 0, possuiDivisoes: true })
    expenseSplitService.listarAtivas.mockResolvedValue([divisao])
    expenseSplitService.listarHistorico.mockResolvedValue({ divisoes: [], total: 0, paginas: 1, pagina: 1 })
    expenseSplitService.desmarcarParticipantePago.mockResolvedValue({
      ...divisao,
      participantes: divisao.participantes.map((p) =>
        p.id === 'p1' ? { ...p, status: 'PENDENTE', dataPagamento: null } : p
      ),
    })
  })

  it('mostra "Desfazer pagamento" só para participante pago que não pagou a conta', () => {
    render(<ExpenseSplitDetailsModal open divisao={divisao} onClose={vi.fn()} onDesfazerPagamento={vi.fn()} />)

    expect(screen.getByRole('button', { name: /desfazer pagamento de joão/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /desfazer pagamento de você/i })).not.toBeInTheDocument()
  })

  it('sem o callback o modal continua somente leitura', () => {
    render(<ExpenseSplitDetailsModal open divisao={divisao} onClose={vi.fn()} />)

    expect(screen.queryByRole('button', { name: /desfazer pagamento/i })).not.toBeInTheDocument()
  })

  it('pede confirmação e só então chama desmarcarParticipantePago', async () => {
    render(<ExpenseSplitPage />)

    fireEvent.click(await screen.findByRole('button', { name: /ver detalhes de jantar/i }))
    fireEvent.click(await screen.findByRole('button', { name: /desfazer pagamento de joão/i }))

    expect(await screen.findByText(/desfazer pagamento\?/i)).toBeInTheDocument()
    expect(expenseSplitService.desmarcarParticipantePago).not.toHaveBeenCalled()

    const dialogo = screen.getByText(/desfazer pagamento\?/i).closest('[role="dialog"]') ?? document.body
    const botoes = within(dialogo).getAllByRole('button', { name: /^desfazer pagamento$/i })
    fireEvent.click(botoes[botoes.length - 1])

    await waitFor(() =>
      expect(expenseSplitService.desmarcarParticipantePago).toHaveBeenCalledWith('d1', 'p1')
    )
    await waitFor(() => expect(expenseSplitService.listarAtivas).toHaveBeenCalledTimes(2))
  })

  it('cancelar a confirmação não desfaz o pagamento', async () => {
    render(<ExpenseSplitPage />)

    fireEvent.click(await screen.findByRole('button', { name: /ver detalhes de jantar/i }))
    fireEvent.click(await screen.findByRole('button', { name: /desfazer pagamento de joão/i }))
    fireEvent.click(await screen.findByRole('button', { name: /^cancelar$/i }))

    await waitFor(() => expect(screen.queryByText(/desfazer pagamento\?/i)).not.toBeInTheDocument())
    expect(expenseSplitService.desmarcarParticipantePago).not.toHaveBeenCalled()
  })
})
