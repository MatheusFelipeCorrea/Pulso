import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReportPeriodFilter } from '@/components/features/reports/ReportPeriodFilter.jsx'

// PULSO-TASK-248: filtro de período dos relatórios (PULSO-FEAT-101).
const MES = { periodo: 'mes', mes: '2026-10', ano: '2026' }

describe('ReportPeriodFilter', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 23, 12, 0, 0))
  })
  afterEach(() => vi.useRealTimers())

  const setup = (filtro = MES) => {
    const onChange = vi.fn()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<ReportPeriodFilter filtro={filtro} onChange={onChange} />)
    return { onChange, user }
  }

  it('mostra o período escolhido e marca a aba ativa', () => {
    setup()
    expect(screen.getByRole('button', { name: /Outubro 2026/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Mês específico' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Últimos 3 meses' })).not.toBeChecked()
  })

  it('troca o tipo de período pelas abas', async () => {
    const { onChange, user } = setup()
    await user.click(screen.getByRole('radio', { name: 'Últimos 6 meses' }))
    expect(onChange).toHaveBeenCalledWith({ periodo: '6m' })
  })

  it('navega para o mês anterior e para o próximo', async () => {
    const { onChange, user } = setup()
    await user.click(screen.getByRole('button', { name: 'Mês anterior' }))
    expect(onChange).toHaveBeenLastCalledWith({ mes: '2026-09' })
    await user.click(screen.getByRole('button', { name: 'Próximo mês' }))
    expect(onChange).toHaveBeenLastCalledWith({ mes: '2026-11' })
  })

  it('bloqueia avançar além do mês atual', () => {
    setup({ ...MES, mes: '2026-12' })
    expect(screen.getByRole('button', { name: 'Próximo mês' })).toBeDisabled()
  })

  it('no modo "Ano" as setas mudam o ano', async () => {
    const { onChange, user } = setup({ periodo: 'ano', mes: '2026-12', ano: '2025' })
    await user.click(screen.getByRole('button', { name: 'Ano anterior' }))
    expect(onChange).toHaveBeenLastCalledWith({ ano: '2024' })
    await user.click(screen.getByRole('button', { name: 'Próximo ano' }))
    expect(onChange).toHaveBeenLastCalledWith({ ano: '2026' })
  })

  it('abre a grade de meses, escolhe um mês e fecha', async () => {
    const { onChange, user } = setup()
    await user.click(screen.getByRole('button', { name: /Outubro 2026/ }))
    expect(screen.getByRole('dialog', { name: 'Escolher mês' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Março de 2026' }))
    expect(onChange).toHaveBeenCalledWith({ mes: '2026-03' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('desabilita meses futuros na grade', async () => {
    const { user } = setup({ ...MES, mes: '2026-12' })
    await user.click(screen.getByRole('button', { name: /Dezembro 2026/ }))
    expect(screen.getByRole('button', { name: 'Dezembro de 2026' })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Ano anterior' }))
    expect(screen.getByRole('button', { name: 'Dezembro de 2025' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Próximo ano' })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Próximo ano' }))
    expect(screen.getByRole('button', { name: 'Próximo ano' })).toBeDisabled()
  })

  it('fecha a grade com Esc', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: /Outubro 2026/ }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('no modo "Ano" a grade lista anos e escolhe um', async () => {
    const { onChange, user } = setup({ periodo: 'ano', mes: '2026-12', ano: '2026' })
    await user.click(screen.getByRole('button', { name: /2026/ }))
    expect(screen.getByRole('dialog', { name: 'Escolher ano' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '2024' }))
    expect(onChange).toHaveBeenCalledWith({ ano: '2024' })
  })

  it('nos intervalos explica que o mês escolhido é o último da janela', async () => {
    const { user } = setup({ ...MES, periodo: '3m' })
    await user.click(screen.getByRole('button', { name: /Ago – Out 2026/ }))
    expect(screen.getByText('Escolha o último mês da janela')).toBeInTheDocument()
  })
})
