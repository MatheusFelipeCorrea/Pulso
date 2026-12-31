import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import TripsPage from '@/pages/TripsPage.jsx'
import TripDetailPage from '@/pages/TripDetailPage.jsx'
import * as moedaService from '@/services/moedaService.js'
import * as viagemService from '@/services/viagemService.js'

vi.mock('@/services/moedaService.js', () => ({
  obterCatalogo: vi.fn().mockResolvedValue({
    moedas: [
      { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$', flag: '🇧🇷' },
      { code: 'USD', name: 'Dólar Americano', symbol: 'US$', flag: '🇺🇸' },
    ],
  }),
  listarFavoritas: vi.fn().mockResolvedValue({ favoritas: [], atualizadoEm: null }),
  listarCotacoes: vi.fn().mockResolvedValue({ cotacoes: [] }),
  converterMoeda: vi.fn().mockResolvedValue({
    valorConvertido: '178.57',
    taxa: '0.1786',
  }),
  obterHistorico: vi.fn().mockResolvedValue({
    pontos: [],
    resumo: { atual: '5.60', minima: '5.12', maxima: '5.82', variacao: '0.42' },
  }),
}))

vi.mock('@/services/viagemService.js', () => ({
  listarViagens: vi.fn().mockResolvedValue([]),
  buscarViagem: vi.fn(),
  listarOrigensViagem: vi.fn().mockResolvedValue({ origens: [] }),
  obterMediaPassagem: vi.fn().mockResolvedValue(null),
}))

vi.mock('@/services/metaService.js', () => ({
  buscarMetas: vi.fn().mockResolvedValue({ metas: [] }),
  criarMeta: vi.fn(),
}))

const { toastMock, toastError } = vi.hoisted(() => {
  const error = vi.fn()
  return { toastError: error, toastMock: { success: vi.fn(), error, info: vi.fn() } }
})
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => toastMock,
}))

const viagemNy = {
  id: 'trip-1',
  destino: 'Nova York, Estados Unidos',
  destinoMeta: {
    label: 'Nova York',
    countryName: 'Estados Unidos',
    countryCode: 'US',
    coverImageUrl: 'https://upload.wikimedia.org/nyc.jpg',
  },
  moeda: 'USD',
  dataPrevista: '2030-01-10T12:00:00.000Z',
  totalBrl: '1000.00',
  quantidadeDespesas: 0,
  quantidadeObservacoes: 0,
  despesas: [],
  observacoes: [],
  meta: null,
}

describe('TripsPage', { timeout: 15000 }, () => {
  it('renderiza sem quebrar', async () => {
    render(
      <MemoryRouter>
        <TripsPage />
      </MemoryRouter>
    )
    expect(await screen.findByRole('heading', { level: 1, name: 'Viagens' })).toBeInTheDocument()
  })

  it('mantém a lista de viagens quando a cotação falha (PULSO-TASK-214 / BUG-19)', async () => {
    moedaService.listarFavoritas.mockRejectedValueOnce({ response: { status: 502 } })
    viagemService.listarViagens.mockResolvedValueOnce([viagemNy])

    render(
      <MemoryRouter>
        <TripsPage />
      </MemoryRouter>
    )

    expect(await screen.findByText('Cotação indisponível no momento')).toBeInTheDocument()
    expect((await screen.findAllByText(/Nova York/)).length).toBeGreaterThan(0)
    expect(toastError).not.toHaveBeenCalled()
  })
})

describe('TripDetailPage', { timeout: 15000 }, () => {
  it('carrega o detalhe sem cotação e mostra "Cotação indisponível" (PULSO-TASK-214 / BUG-19)', async () => {
    toastError.mockClear()
    viagemService.buscarViagem.mockResolvedValueOnce(viagemNy)
    moedaService.listarCotacoes.mockRejectedValueOnce({ response: { status: 502 } })

    render(
      <MemoryRouter initialEntries={['/trips/trip-1']}>
        <Routes>
          <Route path="/trips/:id" element={<TripDetailPage />} />
          <Route path="/trips" element={<p>Lista de viagens</p>} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByText('Cotação indisponível')).toBeInTheDocument()
    expect(screen.queryByText('Lista de viagens')).not.toBeInTheDocument()
    expect(toastError).not.toHaveBeenCalled()
  })

  it('exibe pretensões na moeda da viagem com conversão em R$ (PULSO-TASK-215 / PRD-11)', async () => {
    viagemService.buscarViagem.mockResolvedValueOnce({
      ...viagemNy,
      totalBrl: '1000.00',
      totalMoeda: '200.00',
      cotacaoIndisponivel: false,
      despesas: [
        {
          id: 'd1',
          categoria: 'HOSPEDAGEM',
          descricao: 'Hotel antigo',
          valorEstimado: '500.00',
          moedaValor: 'BRL',
          valorBrl: '500.00',
          valorMoeda: '100.00',
        },
        {
          id: 'd2',
          categoria: 'PASSEIOS',
          descricao: 'Museu',
          valorEstimado: '100.00',
          moedaValor: 'USD',
          valorBrl: '500.00',
          valorMoeda: '100.00',
        },
      ],
    })
    moedaService.listarCotacoes.mockResolvedValueOnce({
      cotacoes: [{ code: 'USD', bid: 5, updatedAt: '2026-12-22T12:00:00.000Z' }],
    })

    render(
      <MemoryRouter initialEntries={['/trips/trip-1']}>
        <Routes>
          <Route path="/trips/:id" element={<TripDetailPage />} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByRole('heading', { name: 'Gastos previstos' })).toBeInTheDocument()
    expect(screen.getAllByText(/US\$\s?100,00/).length).toBeGreaterThanOrEqual(2)
    expect(screen.getAllByText(/≈ R\$\s?500,00/).length).toBe(2)
    expect(screen.getAllByText(/US\$\s?200,00/).length).toBeGreaterThanOrEqual(1)
  })
})
