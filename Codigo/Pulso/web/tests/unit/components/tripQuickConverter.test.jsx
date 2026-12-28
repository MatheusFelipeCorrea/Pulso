import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TripQuickConverter } from '@/components/features/trips/TripQuickConverter.jsx'

vi.mock('@/services/moedaService.js', () => ({
  listarCotacoes: vi.fn().mockResolvedValue({ cotacoes: [] }),
}))

describe('TripQuickConverter', () => {
  it('botão de inverter moedas é filho direto da grade', () => {
    render(
      <TripQuickConverter
        catalog={[
          { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$' },
          { code: 'USD', name: 'Dólar Americano', symbol: 'US$' },
        ]}
        favoritas={[{ code: 'USD', bid: 5 }]}
      />
    )
    const botao = screen.getByRole('button', { name: 'Inverter moedas' })
    expect(botao.parentElement).toHaveClass('trips-converter__grid')
  })
})
