import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { GroupDetailTripCard } from '@/components/features/groups/detail/GroupDetailTripCard.jsx'

vi.mock('@/services/viagemService.js', () => ({
  listarDestinosViagem: vi.fn().mockResolvedValue({ destinos: [], total: 0 }),
}))

const membros = [
  { id: 'ana', nome: 'Ana', urlAvatar: null, souEu: true },
  { id: 'bia', nome: 'Bia', urlAvatar: null, souEu: false },
]

const viagemBase = (overrides = {}) => ({
  id: 'vg-1',
  destino: 'Nova York',
  destinoMeta: null,
  moeda: 'USD',
  dataPrevista: '2099-07-01T12:00:00.000Z',
  totalGrupo: '1000.00',
  totalGrupoMoeda: '200.00',
  cotacaoIndisponivel: false,
  membros: [
    {
      usuarioId: 'ana',
      nome: 'Ana',
      urlAvatar: null,
      total: '500.00',
      totalMoeda: '100.00',
      despesas: [
        {
          id: 'd1',
          categoria: 'HOSPEDAGEM',
          descricao: null,
          valorEstimado: '500.00',
          moedaValor: 'BRL',
          valorBrl: '500.00',
          valorMoeda: '100.00',
        },
      ],
    },
    {
      usuarioId: 'bia',
      nome: 'Bia',
      urlAvatar: null,
      total: '500.00',
      totalMoeda: '100.00',
      despesas: [
        {
          id: 'd2',
          categoria: 'PASSEIOS',
          descricao: null,
          valorEstimado: '100.00',
          moedaValor: 'USD',
          valorBrl: '500.00',
          valorMoeda: '100.00',
        },
      ],
    },
  ],
  ...overrides,
})

describe('Viagem do grupo na moeda local (PULSO-TASK-234)', () => {
  it('mostra pretensões e total na moeda da viagem com a conversão em R$', () => {
    render(<GroupDetailTripCard viagem={viagemBase()} membros={membros} />)

    expect(screen.getAllByText(/US\$\s?100,00/)).toHaveLength(2)
    expect(screen.getAllByText(/≈ R\$\s?500,00/)).toHaveLength(2)
    expect(screen.getByText(/US\$\s?200,00/)).toBeInTheDocument()
    expect(screen.getByText(/≈ R\$\s?1\.000,00/)).toBeInTheDocument()
  })

  it('viagem em BRL (dados legados) continua exibindo só em R$', () => {
    const viagem = viagemBase({
      moeda: 'BRL',
      totalGrupo: '500.00',
      totalGrupoMoeda: undefined,
      cotacaoIndisponivel: undefined,
      membros: [
        {
          usuarioId: 'ana',
          nome: 'Ana',
          urlAvatar: null,
          total: '500.00',
          despesas: [{ id: 'd1', categoria: 'HOSPEDAGEM', descricao: null, valorEstimado: '500.00' }],
        },
      ],
    })

    render(<GroupDetailTripCard viagem={viagem} membros={membros.slice(0, 1)} />)

    expect(screen.getAllByText(/R\$\s?500,00/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/≈/)).not.toBeInTheDocument()
    expect(screen.queryByText(/US\$/)).not.toBeInTheDocument()
  })

  it('cotação indisponível não quebra o card e não mostra total/saldos parciais em R$', () => {
    const viagem = viagemBase({
      totalGrupo: '500.00',
      totalGrupoMoeda: null,
      cotacaoIndisponivel: true,
      membros: [
        {
          usuarioId: 'bia',
          nome: 'Bia',
          urlAvatar: null,
          total: '0.00',
          totalMoeda: '100.00',
          despesas: [
            {
              id: 'd2',
              categoria: 'PASSEIOS',
              descricao: null,
              valorEstimado: '100.00',
              moedaValor: 'USD',
              valorBrl: null,
              valorMoeda: '100.00',
            },
          ],
        },
      ],
    })

    render(<GroupDetailTripCard viagem={viagem} membros={membros} />)

    expect(screen.getByText(/US\$\s?100,00/)).toBeInTheDocument()
    expect(screen.getAllByText('Cotação indisponível').length).toBeGreaterThanOrEqual(2)
    expect(screen.queryByText(/R\$\s?500,00/)).not.toBeInTheDocument()
  })
})
