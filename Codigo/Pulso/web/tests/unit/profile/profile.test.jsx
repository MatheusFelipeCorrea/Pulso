import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '@/design-system/components'
import * as perfilService from '@/services/perfilService.js'
import { camposDeReceita } from '@/utils/modoUso.js'
import { PasswordModal } from '@/components/features/profile/PasswordModal.jsx'

vi.mock('@/services/perfilService.js')

const renderModal = (perfil, props = {}) =>
  render(
    <ToastProvider>
      <PasswordModal perfil={perfil} onClose={props.onClose ?? vi.fn()} onDone={props.onDone ?? vi.fn()} />
    </ToastProvider>
  )

describe('PasswordModal', () => {
  beforeEach(() => vi.clearAllMocks())

  it('só habilita o envio com todos os requisitos e a confirmação', async () => {
    const user = userEvent.setup()
    renderModal({ temSenha: true })
    const botao = screen.getByRole('button', { name: 'Alterar senha' })

    await user.type(screen.getByLabelText('Senha atual'), 'Antiga@123')
    await user.type(screen.getByLabelText('Nova senha'), 'Nova@1234')
    expect(botao).toBeDisabled()

    await user.type(screen.getByLabelText('Confirmar nova senha'), 'Nova@1234')
    await user.click(botao)

    expect(perfilService.trocarSenha).toHaveBeenCalledWith({
      senhaAtual: 'Antiga@123',
      novaSenha: 'Nova@1234',
      confirmarSenha: 'Nova@1234',
    })
  })

  it('conta só com Google define a senha sem pedir a atual', () => {
    renderModal({ temSenha: false })

    expect(screen.queryByLabelText('Senha atual')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Definir senha' })).toBeDisabled()
  })
})

describe('camposDeReceita', () => {
  const nomes = (modo, vt) => camposDeReceita(modo, vt).map((campo) => campo.valor)

  it('segue o modo de uso', () => {
    expect(nomes('CLT')).toEqual(['valorSalario', 'valorVa', 'valorVr', 'valorVt'])
    expect(nomes('PJ', null)).toEqual(['valorSalario'])
    expect(nomes('PJ', true)).toEqual(['valorSalario', 'valorVt'])
    expect(nomes('PESSOA_FISICA', true)).toEqual(['valorSalario'])
  })
})
