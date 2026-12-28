import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GroupImagePicker } from '@/components/features/groups/GroupImagePicker.jsx'
import { PurchaseItemImagePicker } from '@/components/features/purchase-planning/PurchaseItemImagePicker.jsx'

describe('seletores de imagem', () => {
  const original = { createObjectURL: URL.createObjectURL, revokeObjectURL: URL.revokeObjectURL }
  afterEach(() => Object.assign(URL, original))

  it('botão de remover imagem do item fica direto no contêiner da prévia', () => {
    render(<PurchaseItemImagePicker imagemUrl="https://example.com/foto.jpg" />)
    const botao = screen.getByRole('button', { name: 'Remover imagem' })
    expect(botao.parentElement).toHaveClass('pp-image-picker__preview-wrap')
  })

  it('botão de remover imagem do grupo fica direto no contêiner da prévia', () => {
    URL.createObjectURL = vi.fn(() => 'blob:foto')
    URL.revokeObjectURL = vi.fn()
    const file = new File(['x'], 'foto.png', { type: 'image/png' })
    render(<GroupImagePicker file={file} />)
    const botao = screen.getByRole('button', { name: 'Remover imagem selecionada' })
    expect(botao.parentElement).toHaveClass('group-image-picker__preview-wrap')
  })
})
