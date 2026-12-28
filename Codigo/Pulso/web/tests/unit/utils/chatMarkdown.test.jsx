import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { renderizarMarkdown } from '@/utils/chatMarkdown.jsx'

describe('chatMarkdown', () => {
  it('mostra negrito, itálico e lista sem deixar os asteriscos', () => {
    render(<div>{renderizarMarkdown('Seu saldo é **R$ 1.500,50** e *Moradia*.\n\n- Alimentação\n- Transporte')}</div>)

    expect(screen.getByText('R$ 1.500,50').tagName).toBe('STRONG')
    expect(screen.getByText('Moradia').tagName).toBe('STRONG')
    expect(screen.getByText('Transporte')).toBeInTheDocument()
    expect(screen.queryByText(/\*/)).not.toBeInTheDocument()
  })

  it('mantém literais asteriscos e sublinhados no meio de palavras', () => {
    const texto = 'PAG*Jose e PAG*Ana pagaram conta_luz_casa e ação_mês_atual'
    const { container } = render(<div>{renderizarMarkdown(texto)}</div>)
    expect(container.textContent).toBe(texto)
    expect(container.querySelector('strong, em')).toBeNull()
  })

  it('continua formatando marcas simples nas bordas de palavra', () => {
    render(<div>{renderizarMarkdown('Veja *Moradia* e _Lazer_.')}</div>)
    expect(screen.getByText('Moradia').tagName).toBe('STRONG')
    expect(screen.getByText('Lazer').tagName).toBe('EM')
  })

  it('preserva a numeração de listas separadas por linhas em branco', () => {
    const { container } = render(<div>{renderizarMarkdown('1. Primeiro\n\n2. Segundo\n\n3. Terceiro')}</div>)
    const listas = [...container.querySelectorAll('ol')]
    expect(listas.map((lista) => lista.getAttribute('start'))).toEqual(['1', '2', '3'])
  })

  it('não interpreta HTML cru', () => {
    render(<div>{renderizarMarkdown('<img src=x onerror=alert(1)> **ok**')}</div>)

    expect(screen.getByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument()
    expect(screen.getByText('ok').tagName).toBe('STRONG')
    expect(document.querySelector('img')).toBeNull()
  })
})
