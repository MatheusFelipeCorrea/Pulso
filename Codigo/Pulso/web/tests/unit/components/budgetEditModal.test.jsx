import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { BudgetEditModal } from '@/components/features/budget/BudgetEditModal.jsx'

const categoriaComRollover = {
  categoriaId: 'c1',
  categoriaNome: 'Mercado',
  categoriaIcone: 'Tag',
  categoriaCor: '#111111',
  limiteValor: 600,
  rolloverAtivo: true,
  valorRollover: 100,
}

const renderModal = (props = {}) =>
  render(
    <BudgetEditModal
      open
      onClose={vi.fn()}
      mesReferencia="2026-02-01"
      categoriasComLimite={[categoriaComRollover]}
      rendaMensal={0}
      {...props}
    />
  )

describe('BudgetEditModal — aviso de renda (PRD-09)', () => {
  it('sem renda configurada mostra aviso neutro em vez de "Ótimo!"', () => {
    renderModal({ rendaMensal: 0 })

    expect(screen.getByTestId('budget-edit-modal-sem-renda')).toBeInTheDocument()
    expect(screen.queryByText(/Ótimo!/)).not.toBeInTheDocument()
  })

  it('com renda e orçamento dentro dela mantém o "Ótimo!"', () => {
    renderModal({ rendaMensal: 5000 })

    expect(screen.queryByTestId('budget-edit-modal-sem-renda')).not.toBeInTheDocument()
    expect(screen.getByText(/Ótimo!/)).toBeInTheDocument()
  })
})

describe('BudgetEditModal — base e sobra herdada (BUG-20)', () => {
  it('o campo mostra só a base e a dica mostra a sobra e o total do mês', () => {
    renderModal()

    expect(screen.getByDisplayValue('500,00')).toBeInTheDocument()
    expect(screen.getByTestId('budget-rollover-hint-c1')).toHaveTextContent(/100,00/)
    expect(screen.getByTestId('budget-rollover-hint-c1')).toHaveTextContent(/600,00/)
  })

  it('ao salvar sem mudar nada, envia o mesmo total armazenado (base + sobra)', async () => {
    const onSalvar = vi.fn().mockResolvedValue(undefined)
    renderModal({ onSalvar })

    fireEvent.click(screen.getByRole('button', { name: 'Salvar Limites' }))

    await waitFor(() => expect(onSalvar).toHaveBeenCalled())
    expect(onSalvar.mock.calls[0][0].limites).toEqual([
      { categoriaId: 'c1', limiteValor: 600, rolloverAtivo: true },
    ])
  })

  it('trata o erro de salvar sem deixar a promise rejeitada', async () => {
    const erro = new Error('falhou')
    const onSalvar = vi.fn().mockRejectedValue(erro)
    const rejeicoes = []
    const onUnhandled = (reason) => rejeicoes.push(reason)
    globalThis.process.on('unhandledRejection', onUnhandled)

    renderModal({ onSalvar })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar Limites' }))

    await waitFor(() => expect(onSalvar).toHaveBeenCalled())
    await new Promise((resolve) => setTimeout(resolve, 0))
    globalThis.process.off('unhandledRejection', onUnhandled)

    expect(rejeicoes).toEqual([])
    expect(screen.getByRole('button', { name: 'Salvar Limites' })).toBeInTheDocument()
  })
})
