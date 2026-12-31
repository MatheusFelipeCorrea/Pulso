import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DashboardDestaque } from '@/components/features/dashboard/DashboardDestaque.jsx'
import { DashboardCarteira } from '@/components/features/dashboard/DashboardCarteira.jsx'
import { DashboardBudgetAlerts, resumirAlertas } from '@/components/features/dashboard/DashboardBudgetAlerts.jsx'
import { DashboardCategoryDonut, montarFatias } from '@/components/features/dashboard/DashboardCategoryDonut.jsx'
import { BarrasDoMes, completarMes } from '@/components/tela/BarrasDoMes.jsx'

const naRota = (el) => render(<MemoryRouter>{el}</MemoryRouter>)

describe('Início, disponível no mês (RF-007, PULSO-TASK-219)', () => {
  const fluxo = { receitasTotal: '4170.80', despesasTotal: '8681.45', serie: [] }

  it('mostra o saldo com o rótulo do mês, o que entrou e o que saiu', () => {
    naRota(<DashboardDestaque saldoTotal={{ valor: '2150.00' }} fluxo={fluxo} periodo="2026-03" />)
    expect(screen.getByText('Disponível no mês')).toBeInTheDocument()
    expect(screen.getByText(/sem a poupança/i)).toBeInTheDocument()
    const texto = screen.getByLabelText('Resumo do mês').textContent
    expect(texto).toMatch(/2\.150,00/)
    expect(texto).toMatch(/4\.170,80/)
    expect(texto).toMatch(/8\.681,45/)
  })

  it('"Ver relatório" abre Relatórios no mês que está na tela', () => {
    naRota(<DashboardDestaque saldoTotal={{ valor: '0' }} fluxo={fluxo} periodo="2026-03" />)
    expect(screen.getByRole('link', { name: 'Ver relatório' })).toHaveAttribute('href', '/reports?periodo=mes&mes=2026-03')
  })
})

describe('Início, carteira', () => {
  const recursos = [
    { tipo: 'DINHEIRO', saldo: '1400.00', sugestaoDiaria: null },
    { tipo: 'VA', saldo: '-128.93', sugestaoDiaria: null },
    { tipo: 'VR', saldo: '100.00', sugestaoDiaria: '12.50' },
  ]

  it('traz para a frente o cartão tocado e explica o saldo', () => {
    render(<DashboardCarteira recursos={recursos} poupanca="0.00" />)
    expect(screen.getByRole('button', { name: /^Dinheiro/ })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: /Vale-Alimentação/ }))
    expect(screen.getByRole('button', { name: /Vale-Alimentação/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Passou da recarga')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Vale-Refeição/ }))
    expect(screen.getByText(/12,50 por dia/)).toBeInTheDocument()
  })

  it('a poupança só aparece quando teve movimento no mês', () => {
    const { rerender } = render(<DashboardCarteira recursos={recursos} poupanca="0.00" />)
    expect(screen.queryByText('Poupança')).not.toBeInTheDocument()
    rerender(<DashboardCarteira recursos={recursos} poupanca="699.63" />)
    expect(screen.getByRole('button', { name: /Poupança/ }).textContent).toMatch(/699,63/)
  })
})

describe('Início, alertas de orçamento', () => {
  const alerta = (nome, gasto, limite) => ({
    categoriaId: nome,
    categoriaNome: nome,
    gastoValor: String(gasto),
    limiteValor: String(limite),
    percentualUsado: (gasto / limite) * 100,
    status: gasto >= limite ? 'estourado' : 'alerta',
  })
  beforeEach(() => localStorage.clear())

  it('destaca quem passou mais em reais e conta o resto em texto', () => {
    const r = resumirAlertas([alerta('Lazer', 150, 100), alerta('Compras', 900, 300), alerta('Saúde', 93, 100)])
    expect(r.titulo).toMatch(/Compras passou R\$\s*600,00 do limite/)
    expect(r.texto).toContain('Lazer também passou.')
    expect(r.texto).toMatch(/Saúde em 93/)
    expect(r.grave).toBe(true)
  })

  it('sem ninguém estourado o aviso é mais leve', () => {
    const r = resumirAlertas([alerta('Saúde', 93, 100)])
    expect(r.titulo).toMatch(/Saúde já usou 93/)
    expect(r.texto).toBe('')
    expect(r.grave).toBe(false)
  })

  it('fechar vale só para aquele mês', () => {
    const tela = (periodo) => (
      <MemoryRouter>
        <DashboardBudgetAlerts alertas={[alerta('Lazer', 150, 100)]} periodo={periodo} />
      </MemoryRouter>
    )
    const { rerender } = render(tela('2026-11'))
    fireEvent.click(screen.getByRole('button', { name: /fechar alertas/i }))
    expect(screen.queryByText(/Lazer passou/)).not.toBeInTheDocument()
    rerender(tela('2026-12'))
    expect(screen.getByText(/Lazer passou/)).toBeInTheDocument()
  })
})

describe('Início, para onde foi', () => {
  const cats = Array.from({ length: 9 }, (_, i) => ({ categoriaId: `c${i}`, nome: `Cat ${i}`, cor: '#111', total: String(100 - i * 10) }))

  it('junta as menores e a soma continua a mesma', () => {
    const { total, fatias } = montarFatias(cats)
    expect(fatias).toHaveLength(7)
    expect(fatias.at(-1).nome).toBe('Mais 3 categorias')
    expect(fatias.reduce((s, f) => s + f.total, 0)).toBe(total)
    expect(fatias.reduce((s, f) => s + f.percentual, 0)).toBeCloseTo(100)
  })

  it('sem gasto não desenha nada e avisa', () => {
    naRota(<DashboardCategoryDonut categorias={[]} />)
    expect(screen.getByText(/nenhum gasto/i)).toBeInTheDocument()
  })
})

describe('Barras do mês', () => {
  const serie = [
    { dia: '2026-02-05', receitas: '100.00', despesas: '0' },
    { dia: '2026-02-06', receitas: '0', despesas: '40.00' },
  ]

  it('completa o mês inteiro, inclusive fevereiro', () => {
    const dias = completarMes(serie, '2026-02')
    expect(dias).toHaveLength(28)
    expect(dias[4]).toEqual({ dia: '2026-02-05', receitas: 100, despesas: 0 })
    expect(dias[27]).toEqual({ dia: '2026-02-28', receitas: 0, despesas: 0 })
  })

  it('anda pelos dias com as setas e escolhe com Enter', () => {
    const onDia = vi.fn()
    render(<BarrasDoMes serie={serie} periodo="2026-02" resumo="Fevereiro" onDia={onDia} diaEscolhido="2026-02-05" />)
    const grafico = screen.getByRole('group', { name: /entradas e saídas por dia/i })
    expect(screen.getByText(/entrou/)).toBeInTheDocument()
    fireEvent.keyDown(grafico, { key: 'ArrowRight' })
    expect(screen.getByText(/saiu/).textContent).toMatch(/6 de fevereiro saiu R\$\s*40,00/)
    fireEvent.keyDown(grafico, { key: 'Enter' })
    expect(onDia).toHaveBeenCalledWith('2026-02-06')
  })
})
