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

  it('não interpreta HTML cru', () => {
    render(<div>{renderizarMarkdown('<img src=x onerror=alert(1)> **ok**')}</div>)

    expect(screen.getByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument()
    expect(screen.getByText('ok').tagName).toBe('STRONG')
    expect(document.querySelector('img')).toBeNull()
  })
})
