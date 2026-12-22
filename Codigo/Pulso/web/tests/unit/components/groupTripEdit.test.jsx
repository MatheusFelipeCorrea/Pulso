import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TripFormModal } from '@/components/features/trips/TripFormModal.jsx'
import { GroupDetailTripCard } from '@/components/features/groups/detail/GroupDetailTripCard.jsx'
import { UnlinkGroupTripModal } from '@/components/features/groups/UnlinkGroupTripModal.jsx'

vi.mock('@/services/viagemService.js', () => ({
  listarDestinosViagem: vi.fn().mockResolvedValue({ destinos: [], total: 0 }),
}))

vi.mock('@/services/moedaService.js', () => ({
  listarCotacoes: vi.fn().mockResolvedValue({ cotacoes: [] }),
}))

const viagem = {
  id: 'vg-1',
  destino: 'Lisboa, Portugal',
  destinoMeta: null,
  moeda: 'EUR',
  dataPrevista: '2099-01-10T12:00:00.000Z',
  totalGrupo: '0.00',
  membros: [],
}

const grupo = { id: 'g1', nome: 'Amigos', membros: [{ id: 'usr-1' }] }

describe('Editar e desvincular viagem do grupo (PULSO-TASK-182)', () => {
  it('admin vê "Editar viagem" no card; membro comum não', () => {
    const { rerender } = render(
      <GroupDetailTripCard viagem={viagem} membros={[]} onEditTrip={vi.fn()} isAdmin />
    )
    expect(screen.getByRole('button', { name: /editar viagem/i })).toBeInTheDocument()

    rerender(<GroupDetailTripCard viagem={viagem} membros={[]} onEditTrip={vi.fn()} isAdmin={false} />)
    expect(screen.queryByRole('button', { name: /editar viagem/i })).not.toBeInTheDocument()
  })

  it('modal em modo de edição do grupo vem preenchido e salva sem exigir novo destino', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(
      <TripFormModal
        open
        onClose={vi.fn()}
        onSubmit={onSubmit}
        onDelete={vi.fn()}
        viagem={viagem}
        grupo={grupo}
        groupMode
        catalog={[{ code: 'EUR', name: 'Euro' }]}
      />
    )

    expect(screen.getByText('Editar viagem do grupo')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /salvar alterações/i }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      destino: 'Lisboa, Portugal',
      moeda: 'EUR',
      dataPrevista: '2099-01-10T12:00:00.000Z',
    })
  })

  it('botão "Desvincular" chama onDelete', () => {
    const onDelete = vi.fn()
    render(
      <TripFormModal
        open
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        onDelete={onDelete}
        viagem={viagem}
        grupo={grupo}
        groupMode
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /desvincular/i }))
    expect(onDelete).toHaveBeenCalled()
  })

  it('confirmação avisa que as pretensões serão apagadas', () => {
    const onConfirm = vi.fn()
    render(<UnlinkGroupTripModal open viagem={viagem} onClose={vi.fn()} onConfirm={onConfirm} />)

    expect(screen.getByText(/pretensões de gasto dos membros serão apagadas/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^desvincular$/i }))
    expect(onConfirm).toHaveBeenCalled()
  })
})
