import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'

const renderTooltip = () =>
  render(
    <Tooltip content="Dica">
      <button type="button">Alvo</button>
    </Tooltip>
  )

describe('Tooltip', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('mostra o balão depois do atraso', () => {
    renderTooltip()
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Alvo' }))
    act(() => vi.advanceTimersByTime(200))
    expect(screen.getByRole('tooltip')).toHaveTextContent('Dica')
  })

  it('não abre o balão quando o mouse sai antes do atraso', () => {
    renderTooltip()
    const alvo = screen.getByRole('button', { name: 'Alvo' })
    fireEvent.mouseEnter(alvo)
    fireEvent.focus(alvo)
    act(() => vi.advanceTimersByTime(100))
    fireEvent.mouseLeave(alvo)
    act(() => vi.advanceTimersByTime(500))
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('limpa o timer pendente ao desmontar', () => {
    const { unmount } = renderTooltip()
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Alvo' }))
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
