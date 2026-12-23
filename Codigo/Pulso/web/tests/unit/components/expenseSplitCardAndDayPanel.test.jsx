import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ExpenseSplitCard } from '@/components/features/expense-split/ExpenseSplitCard.jsx'
import { CalendarDayPanel } from '@/components/features/calendar/CalendarDayPanel.jsx'

const divisao = {
  id: 'd1',
  titulo: 'Pizza de sexta',
  valorTotal: '240.00',
  data: '2026-12-19',
  participantes: [
    { id: 'p1', nome: 'Ana', valor: '60.00', status: 'PENDENTE', pagouAConta: false },
    { id: 'p2', nome: 'Bruno', valor: '60.00', status: 'PAGO', pagouAConta: false },
    { id: 'p3', nome: 'Carla', valor: '60.00', status: 'PENDENTE', pagouAConta: false },
    { id: 'p4', nome: 'Você', valor: '60.00', status: 'PAGO', pagouAConta: true, ehOrganizador: true },
  ],
}

describe('ExpenseSplitCard', () => {
  it('mostra quem pagou, o progresso e o valor que falta', () => {
    render(<ExpenseSplitCard divisao={divisao} />)

    expect(screen.getByText('Você')).toBeInTheDocument()
    expect(screen.getByText(/pagou a conta/i)).toBeInTheDocument()
    expect(screen.getByText('1 de 3 pagos')).toBeInTheDocument()
    expect(screen.getByText(/falta/i)).toHaveTextContent('120,00')
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33')
  })

  it('marca participante pendente como pago', () => {
    const onMarcarPago = vi.fn()
    render(<ExpenseSplitCard divisao={divisao} onMarcarPago={onMarcarPago} />)

    fireEvent.click(screen.getByRole('button', { name: /marcar ana como pago/i }))

    expect(onMarcarPago).toHaveBeenCalledWith(divisao, divisao.participantes[0])
    expect(screen.queryByRole('button', { name: /marcar bruno como pago/i })).not.toBeInTheDocument()
  })

  it('indica quando todos já acertaram', () => {
    const quitada = {
      ...divisao,
      participantes: divisao.participantes.map((p) => ({ ...p, status: 'PAGO' })),
    }
    render(<ExpenseSplitCard divisao={quitada} />)

    expect(screen.getByText('Tudo acertado')).toBeInTheDocument()
  })
})

describe('CalendarDayPanel — dia sem lembretes', () => {
  const detalhe = { transacoes: [], lembretes: [], totais: { receitas: 0, despesas: 0, saldo: 0 } }

  it('exibe o estado vazio com atalho para criar lembrete', () => {
    const onCreateReminder = vi.fn()
    render(
      <CalendarDayPanel
        selectedDate={new Date(2026, 11, 24)}
        detalhe={detalhe}
        onCreateReminder={onCreateReminder}
      />
    )

    expect(screen.getByText('Nenhum lembrete neste dia.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /adicionar lembrete/i }))
    expect(onCreateReminder).toHaveBeenCalledTimes(1)
  })

  it('sem callback não mostra o atalho', () => {
    render(<CalendarDayPanel selectedDate={new Date(2026, 11, 24)} detalhe={detalhe} />)

    expect(screen.queryByRole('button', { name: /adicionar lembrete/i })).not.toBeInTheDocument()
  })
})
