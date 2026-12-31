import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { JoinGroupModal } from '@/components/features/groups/JoinGroupModal.jsx'
import * as grupoService from '@/services/grupoService.js'

vi.mock('@/services/grupoService.js', () => ({
  previewGrupoPorCodigo: vi.fn(),
  entrarNoGrupo: vi.fn(),
}))

const preview = {
  id: 'grupo-1',
  nome: 'Lisboa 2027',
  quantidadeMembros: 2,
  membrosPreview: [{ id: 'u1', nome: 'Matheus', urlAvatar: null }],
  criador: { id: 'u1', nome: 'Matheus' },
  jaMembro: false,
}

function renderModal(props = {}) {
  const onClose = vi.fn()
  const onJoined = vi.fn()
  render(
    <MemoryRouter initialEntries={['/groups']}>
      <Routes>
        <Route
          path="/groups"
          element={<JoinGroupModal open onClose={onClose} onJoined={onJoined} {...props} />}
        />
        <Route path="/groups/:id" element={<p>Detalhe do grupo</p>} />
      </Routes>
    </MemoryRouter>
  )
  return { onClose, onJoined }
}

const digitar = (valor) =>
  fireEvent.change(screen.getByPlaceholderText('PULSO-XXXXXXXX'), { target: { value: valor } })

describe('JoinGroupModal (PULSO-TASK-227 / PULSO-FEAT-045)', { timeout: 20000 }, () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('código parcial pede o código completo e não consulta a API', async () => {
    renderModal()

    digitar('pulso-x7')

    expect(screen.getByText('Digite o código completo para buscar o grupo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeDisabled()
    await new Promise((resolve) => setTimeout(resolve, 600))
    expect(grupoService.previewGrupoPorCodigo).not.toHaveBeenCalled()
  })

  it('código completo mostra a prévia e entra no grupo', async () => {
    grupoService.previewGrupoPorCodigo.mockResolvedValue(preview)
    grupoService.entrarNoGrupo.mockResolvedValue({ id: 'grupo-1' })
    const { onClose, onJoined } = renderModal()

    digitar('pulso-x7k2m9qa')

    expect(await screen.findByText('Lisboa 2027')).toBeInTheDocument()
    expect(grupoService.previewGrupoPorCodigo).toHaveBeenCalledWith('PULSO-X7K2M9QA')

    fireEvent.click(screen.getByRole('button', { name: 'Entrar neste grupo' }))

    await waitFor(() => expect(screen.getByText('Detalhe do grupo')).toBeInTheDocument())
    expect(grupoService.entrarNoGrupo).toHaveBeenCalledWith('PULSO-X7K2M9QA')
    expect(onJoined).toHaveBeenCalledWith({ id: 'grupo-1' })
    expect(onClose).toHaveBeenCalled()
  })

  it('quem já é membro é levado ao grupo sem entrar de novo', async () => {
    grupoService.previewGrupoPorCodigo.mockResolvedValue({ ...preview, jaMembro: true })
    renderModal({ initialCodigo: 'PULSO-X7K2M9QA' })

    expect(await screen.findByText('Você já faz parte deste grupo')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ir para o grupo' }))

    await waitFor(() => expect(screen.getByText('Detalhe do grupo')).toBeInTheDocument())
    expect(grupoService.entrarNoGrupo).not.toHaveBeenCalled()
  })

  it('código inexistente mostra o erro da API e mantém o botão desabilitado', async () => {
    grupoService.previewGrupoPorCodigo.mockRejectedValue({
      response: { data: { message: 'Código inválido ou grupo não encontrado' } },
    })
    renderModal()

    digitar('PULSO-ZZZZZZZZ')

    expect(await screen.findByText('Código inválido ou grupo não encontrado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeDisabled()
  })
})
