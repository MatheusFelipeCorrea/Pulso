import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { SegmentedControl } from '@/design-system/components/navigation/SegmentedControl/SegmentedControl.jsx'
import { TruncatedText } from '@/design-system/components/data-display/TruncatedText/TruncatedText.jsx'

const OPCOES = [
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mês', ariaLabel: 'Mês atual' },
  { value: 'geral', label: 'Geral', disabled: true },
]

function Controlado() {
  const [valor, setValor] = useState('semana')
  return <SegmentedControl aria-label="Período" options={OPCOES} value={valor} onChange={setValor} />
}

describe('SegmentedControl', () => {
  it('é um radiogroup com a opção ativa marcada e troca no clique', async () => {
    const user = userEvent.setup()
    render(<Controlado />)

    expect(screen.getByRole('radiogroup', { name: 'Período' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Semana' })).toBeChecked()

    await user.click(screen.getByRole('radio', { name: 'Mês atual' }))
    expect(screen.getByRole('radio', { name: 'Mês atual' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Semana' })).not.toBeChecked()
  })

  it('navega pelas setas pulando opções desabilitadas', async () => {
    const user = userEvent.setup()
    render(<Controlado />)

    screen.getByRole('radio', { name: 'Semana' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Mês atual' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Mês atual' })).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Semana' })).toBeChecked()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'Mês atual' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Geral' })).toBeDisabled()
  })

  it('mostra o tooltip do DS quando a opção tem dica', async () => {
    const user = userEvent.setup()
    render(
      <SegmentedControl
        aria-label="Saldo"
        options={[{ value: 'a', label: 'A', tooltip: 'Explicação de A' }]}
        value="a"
        onChange={() => {}}
      />
    )
    await user.hover(screen.getByRole('radio', { name: 'A' }))
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Explicação de A')
  })

  it('mantém a opção habilitada com dica como filha direta do grupo', () => {
    render(
      <SegmentedControl
        aria-label="Saldo"
        options={[
          { value: 'a', label: 'A', tooltip: 'Explicação de A' },
          { value: 'b', label: 'B', tooltip: 'Indisponível', disabled: true },
        ]}
        value="a"
        onChange={() => {}}
      />
    )
    const grupo = screen.getByRole('radiogroup', { name: 'Saldo' })
    expect(screen.getByRole('radio', { name: 'A' }).parentElement).toBe(grupo)
    expect(screen.getByRole('radio', { name: 'B' }).parentElement).toHaveClass('ds-segmented__tooltip')
  })
})

describe('TruncatedText', () => {
  it('renderiza o texto no elemento pedido sem title nativo', () => {
    render(<TruncatedText as="p" className="x" text="Mercado Central" />)
    const el = screen.getByText('Mercado Central')
    expect(el.tagName).toBe('P')
    expect(el).not.toHaveAttribute('title')
  })
})
