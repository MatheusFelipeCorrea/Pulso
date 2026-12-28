import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BudgetCategoryItem } from '@/components/features/budget/BudgetCategoryItem.jsx'

describe('BudgetCategoryItem', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      }
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it('marca o embrulho dos valores para receber a área da grade', () => {
    const { container } = render(
      <BudgetCategoryItem
        categoria={{ categoriaNome: 'Mercado', gastoValor: 100, limiteValor: 200, percentualUsado: 50 }}
      />
    )
    const embrulho = container.querySelector('.budget-category-row > .budget-category-row__amounts-wrap')
    expect(embrulho).not.toBeNull()
    expect(embrulho.firstElementChild).toHaveClass('budget-category-row__amounts')
  })
})
