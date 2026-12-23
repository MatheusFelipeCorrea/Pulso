import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DebtSummaryCards } from '@/components/features/debts/DebtSummaryCards.jsx'

const resumo = (meDevem, euDevo, extra = {}) => ({
  meDevem: { total: meDevem, quantidade: 1 },
  euDevo: { total: euDevo, quantidade: 1 },
  ...extra,
})

const cardSaldo = () => screen.getByLabelText('Saldo líquido das dívidas')

describe('DebtSummaryCards — saldo líquido (RN-080, PULSO-TASK-212)', () => {
  it('exibe o saldo líquido positivo vindo da API como "a receber"', () => {
    render(<DebtSummaryCards resumo={resumo('100.00', '30.00', { saldoLiquido: '70.00' })} />)

    const card = cardSaldo()
    expect(within(card).getByText('Saldo líquido')).toBeInTheDocument()
    expect(card.textContent).toMatch(/\+\s*R\$\s*70,00/)
    expect(within(card).getByText(/a receber/i)).toBeInTheDocument()
  })

  it('exibe saldo negativo como "a pagar"', () => {
    render(<DebtSummaryCards resumo={resumo('10.10', '25.30', { saldoLiquido: '-15.20' })} />)

    const card = cardSaldo()
    expect(card.textContent).toMatch(/15,20/)
    expect(card.textContent).not.toMatch(/\+/)
    expect(within(card).getByText(/a pagar/i)).toBeInTheDocument()
  })

  it('calcula pelos totais quando a API não envia saldoLiquido', () => {
    render(<DebtSummaryCards resumo={resumo('50.00', '20.00')} />)

    expect(cardSaldo().textContent).toMatch(/\+\s*R\$\s*30,00/)
  })

  it('saldo zero aparece como equilibrado', () => {
    render(<DebtSummaryCards resumo={resumo('0.00', '0.00', { saldoLiquido: '0.00' })} />)

    expect(within(cardSaldo()).getByText(/tudo equilibrado/i)).toBeInTheDocument()
  })
})
