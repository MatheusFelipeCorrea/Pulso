import { describe, expect, it } from 'vitest'
import {
  barToneFromPercentual,
  formatBudgetAlertStatus,
  formatPercentualCategoria,
  mesReferenciaAnterior,
  periodoToMesReferencia,
  resolveBudgetAmounts,
  statusToProgressVariant,
} from '@/utils/budgetUtils.js'

describe('budgetUtils', () => {
  it('converte período para mês referência e mês anterior', () => {
    expect(periodoToMesReferencia('2026-06')).toBe('2026-06-01')
    expect(mesReferenciaAnterior('2026-01')).toBe('2025-12-01')
  })

  it('mapeia status para variante da barra', () => {
    expect(statusToProgressVariant('estourado')).toBe('danger')
    expect(statusToProgressVariant('alerta')).toBe('warning')
    expect(statusToProgressVariant('ok')).toBe('primary')
  })

  it('define tom da barra baseado no percentual (faixa de alerta em 80% — PRD-09)', () => {
    expect(barToneFromPercentual(120)).toBe('danger')
    expect(barToneFromPercentual(100)).toBe('danger')
    expect(barToneFromPercentual(80)).toBe('warning')
    expect(barToneFromPercentual(79.9)).toBe('primary')
    expect(barToneFromPercentual(70)).toBe('primary')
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

  it('formata status de alerta com excesso em reais', () => {
    expect(
      formatBudgetAlertStatus({ gasto: 1011.7, limite: 100, percentual: 1011.7, estourado: true })
    ).toContain('acima do limite')
  })
})
