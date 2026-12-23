import { describe, expect, it } from 'vitest'
import {
  buildCategoryBreakdown,
  getExpenseValueBrl,
  resolveExpenseFormValue,
  resolveTripTotals,
} from '@/utils/tripDetailUtils.js'

describe('tripDetailUtils — PULSO-TASK-215 (PRD-11)', () => {
  it('breakdown soma em BRL conforme a moeda de cada pretensão', () => {
    const breakdown = buildCategoryBreakdown([
      { categoria: 'HOSPEDAGEM', valorEstimado: '500.00', moedaValor: 'BRL', valorBrl: '500.00' },
      { categoria: 'HOSPEDAGEM', valorEstimado: '100.00', moedaValor: 'USD', valorBrl: '500.00' },
      { categoria: 'PASSEIOS', valorEstimado: '50.00', moedaValor: 'USD', valorBrl: null },
    ])

    expect(breakdown[0]).toMatchObject({ categoria: 'HOSPEDAGEM', valor: 1000 })
    expect(breakdown[1]).toMatchObject({ categoria: 'PASSEIOS', valor: 0 })
  })

  it('resposta antiga (sem valorBrl) continua tratada como BRL', () => {
    expect(getExpenseValueBrl({ valorEstimado: '80.00' })).toBe(80)
    expect(getExpenseValueBrl({ valorEstimado: '80.00', moedaValor: 'USD' })).toBeNull()
  })

  it('usa os totais da API e omite o total em BRL quando a cotação está indisponível', () => {
    expect(
      resolveTripTotals({ moeda: 'USD', totalBrl: '1000.00', totalMoeda: '200.00', cotacaoIndisponivel: false })
    ).toEqual({ totalBrl: 1000, totalMoeda: 200, cotacaoIndisponivel: false })

    expect(
      resolveTripTotals({ moeda: 'USD', totalBrl: '500.00', totalMoeda: null, cotacaoIndisponivel: true })
    ).toEqual({ totalBrl: undefined, totalMoeda: undefined, cotacaoIndisponivel: true })
  })

  it('sem campos novos mantém o cálculo antigo (totalBrl ÷ bid; sem cotação = indefinido)', () => {
    expect(resolveTripTotals({ moeda: 'USD', totalBrl: '1000.00' }, 5).totalMoeda).toBe(200)
    expect(resolveTripTotals({ moeda: 'USD', totalBrl: '1000.00' }, null).totalMoeda).toBeUndefined()
  })

  it('valor do formulário na moeda da viagem para pretensão legada em BRL', () => {
    expect(resolveExpenseFormValue({ valorEstimado: '100.00', moedaValor: 'USD' }, 'USD')).toBe(100)
    expect(
      resolveExpenseFormValue({ valorEstimado: '500.00', moedaValor: 'BRL', valorMoeda: '100.00' }, 'USD')
    ).toBe(100)
    expect(resolveExpenseFormValue({ valorEstimado: '500.00' }, 'USD', 5)).toBe(100)
    expect(resolveExpenseFormValue({ valorEstimado: '500.00' }, 'USD', null)).toBeNull()
  })
})
