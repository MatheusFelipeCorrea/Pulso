import { describe, expect, it } from 'vitest'
import {
  formatPercentualCategoria,
  mesReferenciaAnterior,
  periodoToMesReferencia,
  resolveBudgetAmounts,
} from '@/utils/budgetUtils.js'

describe('budgetUtils', () => {
  it('converte período para mês referência e mês anterior', () => {
    expect(periodoToMesReferencia('2026-06')).toBe('2026-06-01')
    expect(mesReferenciaAnterior('2026-01')).toBe('2025-12-01')
  })

  it('formata percentual inteiro e decimal com vírgula', () => {
    expect(formatPercentualCategoria(10)).toBe('10%')
    expect(formatPercentualCategoria(10.16)).toBe('10,2%')
  })

  it('resolve gasto a partir de limite e percentual', () => {
    expect(resolveBudgetAmounts({ limiteValor: 100, percentualUsado: 150 })).toEqual({
      gasto: 150,
      limite: 100,
    })
  })

})
