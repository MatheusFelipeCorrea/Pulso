import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { GroupDetailTripCard } from '@/components/features/groups/detail/GroupDetailTripCard.jsx'
import { GroupDetailGoalCard } from '@/components/features/groups/detail/GroupDetailGoalCard.jsx'

const membros = [
  { id: 'usr-1', nome: 'Matheus', urlAvatar: null, souEu: true },
  { id: 'usr-2', nome: 'Ana', urlAvatar: null, souEu: false },
]

const viagem = {
  id: 'vg-1',
  destino: 'Lisboa',
  moeda: 'EUR',
  dataPrevista: '2027-01-10T12:00:00.000Z',
  totalGrupo: '100.00',
  membros: [],
}

const metaAtiva = {
  id: 'meta-1',
  nome: 'Hotel',
  valorAlvo: '1000.00',
  valorAtual: '100.00',
  status: 'ATIVA',
  aportesPorMembro: [],
}

describe('Controles de admin do grupo (RN-114, PULSO-TASK-178)', () => {
  it('membro comum não vê o botão de vincular viagem', () => {
    render(<GroupDetailTripCard membros={membros} onLinkTrip={vi.fn()} isAdmin={false} />)
    expect(screen.queryByRole('button', { name: /vincular viagem/i })).not.toBeInTheDocument()
  })

  it('admin vê o botão de vincular viagem', () => {
    render(<GroupDetailTripCard membros={membros} onLinkTrip={vi.fn()} isAdmin />)
    expect(screen.getByRole('button', { name: /vincular viagem/i })).toBeInTheDocument()
  })

  it('membro comum vê o modo de divisão, mas não consegue trocar', () => {
    const onModoDivisaoChange = vi.fn()
    render(
      <GroupDetailTripCard
        viagem={viagem}
        membros={membros}
        modoDivisao="PRETENSAO"
        onModoDivisaoChange={onModoDivisaoChange}
        isAdmin={false}
      />
    )
    const igual = screen.getByRole('tab', { name: /divisão igual/i })
    expect(igual).toBeDisabled()
    igual.click()
    expect(onModoDivisaoChange).not.toHaveBeenCalled()
  })

  it('admin troca o modo de divisão', () => {
    const onModoDivisaoChange = vi.fn()
    render(
      <GroupDetailTripCard
        viagem={viagem}
        membros={membros}
        modoDivisao="PRETENSAO"
        onModoDivisaoChange={onModoDivisaoChange}
        isAdmin
      />
    )
    screen.getByRole('tab', { name: /divisão igual/i }).click()
    expect(onModoDivisaoChange).toHaveBeenCalledWith('IGUAL')
  })

  it('membro comum não vê criação de meta, mas pode aportar', () => {
    render(
      <GroupDetailGoalCard
        metasLista={[metaAtiva]}
        membros={membros}
        onCreateGoal={vi.fn()}
        onContribute={vi.fn()}
        isAdmin={false}
      />
    )
    expect(screen.queryByRole('button', { name: /nova meta/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /fazer meu aporte/i })).toBeInTheDocument()
  })

  it('membro comum não vê o botão de criar meta no estado vazio', () => {
    render(<GroupDetailGoalCard membros={membros} onCreateGoal={vi.fn()} isAdmin={false} />)
    expect(screen.queryByRole('button', { name: /criar meta do grupo/i })).not.toBeInTheDocument()
  })

  it('admin vê o botão de nova meta', () => {
    render(
      <GroupDetailGoalCard metasLista={[metaAtiva]} membros={membros} onCreateGoal={vi.fn()} isAdmin />
    )
    expect(screen.getByRole('button', { name: /nova meta/i })).toBeInTheDocument()
  })
})
