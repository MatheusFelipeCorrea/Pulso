import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DashboardBalanceSection } from '@/components/features/dashboard/DashboardBalanceSection.jsx'

const recursos = [
  { tipo: 'DINHEIRO', saldo: '1400.00', sugestaoDiaria: null },
  { tipo: 'VA', saldo: '500.00', sugestaoDiaria: null },
  { tipo: 'VR', saldo: '100.00', sugestaoDiaria: null },
  { tipo: 'VT', saldo: '150.00', sugestaoDiaria: null },
]

describe('DashboardBalanceSection — saldo do mês (RF-007, PULSO-TASK-219)', () => {
  it('rotula o saldo como disponível no mês', () => {
    render(<DashboardBalanceSection saldoTotal={{ valor: '2150.00' }} recursos={recursos} loading={false} />)

    expect(screen.getByText('Disponível no mês')).toBeInTheDocument()
    expect(screen.getByText(/soma dos saldos ao lado, sem a poupança/i)).toBeInTheDocument()
    expect(screen.queryByText('Saldo total disponível')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Saldos do mês por recurso').textContent).toMatch(/R\$\s*2\.150,00/)
  })

  it('mostra quanto foi para a poupança só quando houve movimento', () => {
    const { rerender } = render(
      <DashboardBalanceSection saldoTotal={{ valor: '10.00', guardadoPoupanca: '699.63' }} recursos={recursos} loading={false} />
    )
    expect(screen.getByText(/Poupança no mês/).textContent).toMatch(/699,63/)

    rerender(<DashboardBalanceSection saldoTotal={{ valor: '10.00', guardadoPoupanca: '0.00' }} recursos={recursos} loading={false} />)
    expect(screen.queryByText(/Poupança no mês/)).not.toBeInTheDocument()
  })
})
