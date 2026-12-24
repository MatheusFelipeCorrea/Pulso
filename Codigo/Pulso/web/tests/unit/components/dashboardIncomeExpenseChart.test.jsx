import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { DashboardIncomeExpenseChart } from '@/components/features/dashboard/DashboardIncomeExpenseChart.jsx'

vi.mock('@/design-system/hooks/useTheme.js', () => ({ useTheme: () => ({ theme: 'light' }) }))

describe('DashboardIncomeExpenseChart', () => {
  it('"Ver relatório" abre Relatórios no mês exibido no gráfico', () => {
    render(
      <MemoryRouter>
        <DashboardIncomeExpenseChart
          data={{ serie: [], receitasTotal: '0', despesasTotal: '0' }}
          loading={false}
          periodo="2026-03"
          onChangePeriodo={() => {}}
        />
      </MemoryRouter>
    )

    expect(screen.getByRole('link', { name: 'Ver relatório' })).toHaveAttribute(
      'href',
      '/reports?periodo=mes&mes=2026-03'
    )
  })
})
