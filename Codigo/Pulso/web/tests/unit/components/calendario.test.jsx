import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { CalendarMonthGrid } from '@/components/features/calendar/CalendarMonthGrid.jsx'
import { CalendarProximos } from '@/components/features/calendar/CalendarProximos.jsx'
import { CalendarInsightCard, textoDaVariacao } from '@/components/features/calendar/CalendarInsightCard.jsx'
import { agruparLembretes, quandoVence } from '@/components/features/calendar/lembretes.jsx'
import { ReminderFormModal } from '@/components/features/calendar/ReminderFormModal.jsx'

const lembrete = (dias, extra = {}) => ({
  id: `l${dias}`,
  titulo: `Conta ${dias}`,
  valor: '100.00',
  categoria: 'LUZ',
  dataVencimento: '2026-12-20T12:00:00.000Z',
  diasAteVencimento: dias,
  pago: false,
  ...extra,
})

describe('Calendário, lembretes', () => {
  it('fala o prazo em português simples', () => {
    expect(quandoVence(0)).toBe('Hoje')
    expect(quandoVence(1, '2026-12-20')).toBe('Amanhã, dia 20')
    expect(quandoVence(5, '2026-12-20')).toBe('Em 5 dias, dia 20')
    expect(quandoVence(-1, '2026-12-20')).toBe('Venceu há 1 dia, dia 20')
  })

  it('separa por prazo sem perder nem repetir ninguém', () => {
    const itens = [-2, 0, 7, 8, 30, 31].map((d) => lembrete(d))
    const partes = agruparLembretes(itens)
    expect(partes.map((p) => [p.id, p.lista.length])).toEqual([['atrasadas', 1], ['semana', 2], ['depois', 2], ['frente', 1]])
    expect(partes[1].total).toBe(200)
  })

  it('a próxima conta pode ser marcada direto, e a de dias passados avisa', () => {
    const onMarkPaid = vi.fn()
    const conta = lembrete(-3)
    render(<CalendarProximos items={[conta, lembrete(2)]} onMarkPaid={onMarkPaid} />)
    expect(screen.getByText('Essa ficou pra trás')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Já paguei' }))
    expect(onMarkPaid).toHaveBeenCalledWith(conta)
  })
})

describe('Calendário, mês', () => {
  const mes = new Date(2026, 11, 1, 12)

  it('cada dia diz em texto o que os ícones mostram', () => {
    render(
      <CalendarMonthGrid
        monthDate={mes}
        selectedDate={new Date(2026, 11, 10, 12)}
        dias={{ '2026-12-10': { receitas: 50, despesas: 20, lembretes: 1, temReceita: true, temDespesa: true, temLembrete: true } }}
      />
    )
    const dia = screen.getByRole('button', { name: /10 de dezembro/ })
    expect(dia.getAttribute('aria-label')).toMatch(/entrou R\$\s*50,00, saiu R\$\s*20,00, 1 lembrete/)
    expect(dia).toHaveAttribute('aria-pressed', 'true')
  })

  it('anda com as setas e não sai do mês', () => {
    const onSelectDay = vi.fn()
    render(<CalendarMonthGrid monthDate={mes} selectedDate={new Date(2026, 11, 2, 12)} onSelectDay={onSelectDay} />)
    const dia = screen.getByRole('button', { name: /^2 de dezembro/ })
    fireEvent.keyDown(dia, { key: 'ArrowUp' })
    expect(onSelectDay).not.toHaveBeenCalled()
    fireEvent.keyDown(dia, { key: 'ArrowDown' })
    expect(onSelectDay.mock.calls[0][0].getDate()).toBe(9)
  })
})

describe('Calendário, resumo e formulário', () => {
  it('compara com o mês anterior e leva aos insights', () => {
    render(
      <MemoryRouter>
        <CalendarInsightCard resumo={{ saldo: 10, receitasTotal: 1, despesasTotal: 1, totalTransacoes: 3 }} monthDate={new Date(2026, 11, 1)} />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: /ver os insights do mês/i })).toHaveAttribute('href', '/insights')
    expect(textoDaVariacao({ tipo: 'percentual', valor: -12 })).toMatch(/12% a menos/)
    expect(textoDaVariacao({ tipo: 'contagem', valor: 3 })).toBe('3 a mais que antes')
    expect(textoDaVariacao(null)).toBeNull()
  })

  it('dia 31 repete no 28, o máximo que a API aceita', () => {
    const onSubmit = vi.fn()
    render(<ReminderFormModal open onSubmit={onSubmit} defaultDate={new Date(2026, 11, 31, 12)} />)
    fireEvent.change(screen.getByLabelText(/Título/), { target: { value: 'Aluguel' } })
    fireEvent.click(screen.getByRole('switch', { name: /repetir todo mês/i }))
    fireEvent.click(screen.getByRole('button', { name: 'Criar lembrete' }))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ titulo: 'Aluguel', repetirMensal: true, diaRecorrencia: 28 })
  })
})
