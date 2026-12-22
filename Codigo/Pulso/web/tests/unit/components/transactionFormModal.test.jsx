import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services/transactionService.js', () => ({
  sugerirCategoria: vi.fn().mockResolvedValue({ categoriaId: null }),
}))

import { TransactionFormModal } from '@/components/features/transactions/TransactionFormModal.jsx'

const transacao = {
  id: 'tx1',
  tipo: 'DESPESA',
  valor: '20.00',
  data: '2026-01-10T12:00:00.000Z',
  categoria: { id: 'c1', nome: 'Assinaturas' },
  descricao: 'Streaming',
  recurso: 'DINHEIRO',
  recursoDestino: null,
  tags: [],
  recorrente: true,
  paiId: null,
}

describe('TransactionFormModal — recorrência (BUG-07)', () => {
  it('mostra "Repetir automaticamente" na criação', () => {
    render(<TransactionFormModal open mode="create" opcoes={{}} />)
    expect(screen.getByText('Repetir automaticamente')).toBeInTheDocument()
  })

  it('não mostra o checkbox de recorrência na edição e avisa quando é série', () => {
    render(<TransactionFormModal open mode="edit" transacao={transacao} opcoes={{}} />)
    expect(screen.queryByText('Repetir automaticamente')).not.toBeInTheDocument()
    expect(screen.getByTestId('tx-form-recurring-hint')).toBeInTheDocument()
  })

  it('não mostra aviso de série ao editar transação comum', () => {
    render(
      <TransactionFormModal
        open
        mode="edit"
        transacao={{ ...transacao, recorrente: false }}
        opcoes={{}}
      />
    )
    expect(screen.queryByText('Repetir automaticamente')).not.toBeInTheDocument()
    expect(screen.queryByTestId('tx-form-recurring-hint')).not.toBeInTheDocument()
  })
})
