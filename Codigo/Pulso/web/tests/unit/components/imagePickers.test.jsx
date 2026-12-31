import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GroupImagePicker } from '@/components/features/groups/GroupImagePicker.jsx'
import { EscolherFoto } from '@/components/tela/EscolherFoto.jsx'

describe('escolher foto', () => {
  const original = { createObjectURL: URL.createObjectURL, revokeObjectURL: URL.revokeObjectURL }
  afterEach(() => Object.assign(URL, original))

  const escolher = (tipo, tamanho = 10) => {
    const file = new File(['x'], 'foto', { type: tipo })
    Object.defineProperty(file, 'size', { value: tamanho })
    fireEvent.change(screen.getByTestId('campo-foto'), { target: { files: [file] } })
    return file
  }

  it('recusa formato e tamanho que a API não aceita, e explica', () => {
    const onEscolher = vi.fn()
    render(<EscolherFoto onEscolher={onEscolher} />)
    escolher('image/gif')
    expect(screen.getByRole('alert')).toHaveTextContent(/JPG, PNG ou WEBP/)
    escolher('image/png', 3 * 1024 * 1024)
    expect(screen.getByRole('alert')).toHaveTextContent(/2 MB/)
    expect(onEscolher).not.toHaveBeenCalled()
    const boa = escolher('image/png')
    expect(onEscolher).toHaveBeenCalledWith(boa)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('só mostra "Tirar foto" quando tem uma', () => {
    const onTirar = vi.fn()
    const { rerender } = render(<EscolherFoto onTirar={onTirar} />)
    expect(screen.queryByRole('button', { name: 'Tirar foto' })).not.toBeInTheDocument()
    rerender(<EscolherFoto temFoto onTirar={onTirar} />)
    fireEvent.click(screen.getByRole('button', { name: 'Tirar foto' }))
    expect(onTirar).toHaveBeenCalled()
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
