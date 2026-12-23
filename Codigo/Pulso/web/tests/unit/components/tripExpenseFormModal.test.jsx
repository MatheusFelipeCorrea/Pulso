import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TripExpenseFormModal } from '@/components/features/trips/TripExpenseFormModal.jsx'

const viagem = {
  id: 'trip-1',
  destino: 'Nova York, Estados Unidos',
  destinoMeta: null,
  moeda: 'USD',
  dataPrevista: '2030-01-10T12:00:00.000Z',
}

const renderModal = (props = {}) =>
  render(
    <TripExpenseFormModal
      open
      onClose={vi.fn()}
      viagem={viagem}
      valueCurrency="USD"
      rateBid={5}
      totalAtual={200}
      {...props}
    />
  )

describe('TripExpenseFormModal — valor na moeda da viagem (PULSO-TASK-215)', () => {
  it('rotula o valor na moeda da viagem e mostra a conversão aproximada em R$', () => {
    renderModal({ onSubmit: vi.fn() })

    const input = screen.getByLabelText(/Valor estimado \(USD\)/)
    fireEvent.change(input, { target: { value: '10000' } })

    expect(screen.getByText(/≈ R\$\s?500,00 \(conversão aproximada em BRL\)/)).toBeInTheDocument()
  })

  it('sem cotação indica que a conversão está indisponível', () => {
    renderModal({ onSubmit: vi.fn(), rateBid: null })
    expect(screen.getByText(/Cotação indisponível para converter em R\$/)).toBeInTheDocument()
  })

  it('editar pretensão legada (BRL) sem mexer no valor não reenvia o valor', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderModal({
      onSubmit,
      despesa: {
        id: 'd1',
        categoria: 'HOSPEDAGEM',
        descricao: 'Hotel',
        valorEstimado: '500.00',
        moedaValor: 'BRL',
        valorMoeda: '100.00',
      },
    })

    expect(screen.getByText(/Registrado como R\$\s?500,00/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0][0]).toEqual({ categoria: 'HOSPEDAGEM', descricao: 'Hotel' })
  })

  it('editar o valor de pretensão legada envia o novo valor (na moeda da viagem)', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderModal({
      onSubmit,
      despesa: {
        id: 'd1',
        categoria: 'HOSPEDAGEM',
        descricao: null,
        valorEstimado: '500.00',
        moedaValor: 'BRL',
        valorMoeda: '100.00',
      },
    })

    fireEvent.change(screen.getByLabelText(/Valor estimado \(USD\)/), { target: { value: '12000' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ valorEstimado: 120 })
  })

  it('viagem de grupo continua em BRL (valueCurrency padrão)', () => {
    render(<TripExpenseFormModal open onClose={vi.fn()} onSubmit={vi.fn()} viagem={viagem} />)
    expect(screen.getByLabelText(/Valor estimado \(BRL\)/)).toBeInTheDocument()
  })
})
