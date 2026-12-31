import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services/metaService.js', () => ({
  sugerirReservaEmergencia: vi.fn(),
}))

import { GoalFormModal } from '@/components/features/goals/GoalFormModal.jsx'
import { GoalCard } from '@/components/features/goals/GoalCard.jsx'
import { calcValorSemanalSugerido } from '@/utils/goalBalanceUtils.js'
import { getGoalInsight } from '@/utils/goalStatusUtils.js'

const metaBase = {
  id: 'm1',
  nome: 'Viagem',
  valorAlvo: '1000.00',
  valorAtual: '200.00',
  valorRestante: '800.00',
  percentual: '20.0',
  prazo: '2026-01-15T12:00:00.000Z',
  tipo: 'CURTO_PRAZO',
  status: 'ATIVA',
  descricao: '',
  vencida: true,
  mesesRestantes: 1,
  valorMensalSugerido: '800.00',
  aportes: [
    { id: 'ap1', valor: '200.00', data: '2025-12-10T12:00:00.000Z', criadoEm: '2025-12-10T12:00:00.000Z' },
  ],
}

describe('GoalFormModal — PRD-12', () => {
  it('edita meta vencida sem enviar o prazo quando ele não muda', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<GoalFormModal open meta={metaBase} onSubmit={onSubmit} onClose={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    const payload = onSubmit.mock.calls[0][0]
    expect(payload).not.toHaveProperty('prazo')
    expect(payload).toMatchObject({ nome: 'Viagem', valorAlvo: 1000 })
  }, 20000)

  it('meta concluída abre só com o histórico de aportes (sem salvar) e avisa a reabertura', () => {
    render(
      <GoalFormModal
        open
        meta={{ ...metaBase, status: 'CONCLUIDA', vencida: false, valorAtual: '1000.00' }}
        onSubmit={vi.fn()}
        onClose={vi.fn()}
      />
    )

    expect(screen.queryByRole('button', { name: 'Salvar alterações' })).not.toBeInTheDocument()
    expect(screen.getByText('Meta concluída')).toBeInTheDocument()
    expect(screen.getByText(/a meta será\s+reaberta automaticamente/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Remover aporte/ })).toBeInTheDocument()
  })
})

describe('GoalCard — meta concluída (PRD-12)', () => {
  it('mostra botão para abrir o histórico de aportes', () => {
    const onEdit = vi.fn()
    const meta = { ...metaBase, status: 'CONCLUIDA', vencida: false }
    render(<GoalCard meta={meta} onEdit={onEdit} />)

    fireEvent.click(screen.getByRole('button', { name: 'Ver o que guardou em Viagem' }))
    expect(onEdit).toHaveBeenCalledWith(meta)
    expect(screen.getByText(/Concluída em/)).toBeInTheDocument()
  })
})

describe('sugestão semanal (RF-029)', () => {
  it('converte o mensal em semanal (12/52)', () => {
    expect(calcValorSemanalSugerido(520)).toBe(120)
    expect(calcValorSemanalSugerido(0)).toBe(0)
  })

  it('o insight da meta ativa mostra mês e semana', () => {
    const insight = getGoalInsight({ ...metaBase, vencida: false, valorMensalSugerido: '520.00' })
    expect(insight).toContain('/mês')
    expect(insight).toContain('/semana')
  })
})
