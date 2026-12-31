import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Slider } from '@/design-system/components/inputs/Slider/Slider.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { ToastProvider } from '@/design-system/components/feedback/Toast/ToastContext.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { SemInternet } from '@/components/layouts/SemInternet.jsx'

afterEach(() => vi.useRealTimers())

describe('Chips', () => {
  const opcoes = [
    { value: 'a', label: 'Dia' },
    { value: 'b', label: 'Lista' },
  ]

  it('marca a escolha para o leitor de tela', () => {
    const mudar = vi.fn()
    render(<Chips aria-label="Ver por" options={opcoes} value="a" onChange={mudar} />)
    expect(screen.getByRole('button', { name: 'Dia' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Lista' }))
    expect(mudar).toHaveBeenCalledWith('b')
  })

  it('no modo de várias, liga e desliga', () => {
    const mudar = vi.fn()
    render(<Chips multiple aria-label="Ver por" options={opcoes} value={['a']} onChange={mudar} />)
    fireEvent.click(screen.getByRole('button', { name: 'Lista' }))
    fireEvent.click(screen.getByRole('button', { name: 'Dia' }))
    expect(mudar.mock.calls).toEqual([[['a', 'b']], [[]]])
  })
})

describe('Slider', () => {
  it('mostra e lê o mesmo valor, e devolve número', () => {
    const mudar = vi.fn()
    render(<Slider label="Hoje" min={0} max={200} value={50} formatValue={(v) => `R$ ${v}`} onChange={mudar} />)
    const campo = screen.getByRole('slider', { name: 'Hoje' })
    expect(campo).toHaveAttribute('aria-valuetext', 'R$ 50')
    expect(screen.getByText('R$ 50')).toBeInTheDocument()
    expect(campo.style.getPropertyValue('--parte')).toBe('25%')
    fireEvent.change(campo, { target: { value: '80' } })
    expect(mudar).toHaveBeenCalledWith(80)
  })
})

describe('InputMoney', () => {
  const Campo = (props) => {
    const [valor, setValor] = useState(0)
    return <InputMoney label="Valor" value={valor} onChange={setValor} {...props} />
  }

  it.each(['default', 'large'])('digita em centavos e cola em reais (%s)', (size) => {
    render(<Campo size={size} />)
    const campo = screen.getByLabelText('Valor')
    fireEvent.change(campo, { target: { value: '1234' } })
    expect(campo).toHaveValue('12,34')
    fireEvent.paste(campo, { clipboardData: { getData: () => 'R$ 1.234' } })
    expect(campo).toHaveValue('1.234,00')
    fireEvent.paste(campo, { clipboardData: { getData: () => 'almoço' } })
    expect(campo).toHaveValue('1.234,00')
  })

  it('liga o erro ao campo', () => {
    render(<Campo error="Diga quanto foi" />)
    expect(screen.getByLabelText('Valor')).toHaveAccessibleDescription('Diga quanto foi')
  })
})

describe('Toggle', () => {
  it('troca o ícone junto com o estado', () => {
    const { rerender, container } = render(<Toggle aria-label="Avisar" checked={false} />)
    expect(container.querySelector('.lucide-x')).toBeTruthy()
    rerender(<Toggle aria-label="Avisar" checked />)
    expect(container.querySelector('.lucide-check')).toBeTruthy()
    expect(screen.getByRole('switch', { name: 'Avisar' })).toHaveAttribute('aria-checked', 'true')
  })
})

describe('Modal', () => {
  const abrir = (fechar = vi.fn()) => {
    render(
      <Modal isOpen onClose={fechar} capa={{ titulo: 'Nova meta', texto: 'Pra juntar', cor: 'rosa', desenho: <svg /> }}>
        <input aria-label="Nome" />
      </Modal>
    )
    return fechar
  }

  it('a capa dá nome à janela e fecha no botão e no Esc', () => {
    const fechar = abrir()
    expect(screen.getByRole('dialog', { name: 'Nova meta' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(fechar).toHaveBeenCalledTimes(2)
  })

  it('clicar no fundo fecha, mas selecionar texto e soltar fora não', () => {
    const fechar = abrir()
    const fundo = screen.getByRole('presentation')
    fireEvent.pointerDown(screen.getByLabelText('Nome'))
    fireEvent.click(fundo)
    expect(fechar).not.toHaveBeenCalled()
    fireEvent.pointerDown(fundo)
    fireEvent.click(fundo)
    expect(fechar).toHaveBeenCalledTimes(1)
  })

  it('confirmação crítica começa vazia a cada abertura', () => {
    const confirmar = vi.fn()
    const props = { onClose: vi.fn(), onConfirm: confirmar, title: 'Excluir conta?', variant: 'critical', confirmationText: 'EXCLUIR' }
    const { rerender } = render(<ConfirmModal isOpen {...props} />)
    const botao = () => screen.getByRole('button', { name: 'Excluir' })
    expect(botao()).toBeDisabled()
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'EXCLUIR' } })
    fireEvent.click(botao())
    expect(confirmar).toHaveBeenCalledTimes(1)
    rerender(<ConfirmModal isOpen={false} {...props} />)
    rerender(<ConfirmModal isOpen {...props} />)
    expect(screen.getByRole('textbox')).toHaveValue('')
    expect(botao()).toBeDisabled()
  })
})

describe('Toast', () => {
  const Disparar = ({ aviso }) => {
    const toast = useToast()
    return <button onClick={() => toast.addToast(aviso)}>avisar</button>
  }

  it('desfaz e some; o tempo para com o mouse em cima', () => {
    vi.useFakeTimers()
    const desfazer = vi.fn()
    render(
      <ToastProvider>
        <Disparar aviso={{ type: 'success', title: 'Almoço salvo', action: { label: 'Desfazer', onClick: desfazer } }} />
      </ToastProvider>
    )
    fireEvent.click(screen.getByText('avisar'))
    const aviso = screen.getByRole('status')
    act(() => vi.advanceTimersByTime(7000))
    fireEvent.mouseEnter(aviso)
    act(() => vi.advanceTimersByTime(60000))
    expect(screen.getByText('Almoço salvo')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(desfazer).toHaveBeenCalledTimes(1)
    act(() => vi.advanceTimersByTime(300))
    expect(screen.queryByText('Almoço salvo')).not.toBeInTheDocument()
  })

  it('sem ação, some em 4 segundos', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <Disparar aviso={{ type: 'info', title: 'Oi' }} />
      </ToastProvider>
    )
    fireEvent.click(screen.getByText('avisar'))
    act(() => vi.advanceTimersByTime(4000))
    act(() => vi.advanceTimersByTime(200))
    expect(screen.queryByText('Oi')).not.toBeInTheDocument()
  })
})

describe('SemInternet', () => {
  it('avisa quando cai e some quando volta', () => {
    const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    render(<SemInternet />)
    expect(screen.queryByText(/sem internet/)).not.toBeInTheDocument()
    online.mockReturnValue(false)
    act(() => window.dispatchEvent(new Event('offline')))
    expect(screen.getByText(/sem internet/)).toBeInTheDocument()
    online.mockReturnValue(true)
    act(() => window.dispatchEvent(new Event('online')))
    expect(screen.queryByText(/sem internet/)).not.toBeInTheDocument()
    online.mockRestore()
  })
})
