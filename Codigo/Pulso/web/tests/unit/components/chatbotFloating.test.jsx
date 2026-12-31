import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import { ChatLauncher } from '@/components/features/chatbot/ChatLauncher.jsx'
import { QuickAddModal } from '@/components/features/chatbot/QuickAddModal.jsx'
import * as chatbotService from '@/services/chatbotService.js'

// PULSO-FEAT-114 / RF-139: assistente flutuante e lançamento rápido do Dashboard.
const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))
vi.mock('@/services/chatbotService.js', () => ({
  listarConversas: vi.fn(),
  criarConversa: vi.fn(),
  enviarMensagem: vi.fn(),
  enviarCupom: vi.fn(),
  confirmarLancamentos: vi.fn(),
  desfazerLancamentos: vi.fn(),
  confirmarAcao: vi.fn(),
  descartarPendentes: vi.fn(),
  listarAtalhos: vi.fn(),
}))

const agoraIso = new Date().toISOString()
const conversa = (id, titulo) => ({ id, titulo, criadoEm: agoraIso, atualizadoEm: agoraIso })
const previa = {
  id: 'p1',
  tipo: 'DESPESA',
  valor: 45,
  descricao: 'Almoço',
  data: '2026-12-24',
  categoriaNome: 'Alimentação',
  recurso: 'DINHEIRO',
  status: 'PENDENTE',
}
const resposta = {
  id: 'm2',
  conversaId: 'c9',
  papel: 'assistant',
  conteudo: 'Entendi: Despesa de R$ 45,00.',
  metadados: { tipo: 'lancamentos', previas: [previa] },
  criadoEm: agoraIso,
}
const usuario = {
  id: 'm1',
  conversaId: 'c9',
  papel: 'user',
  conteudo: 'gastei 45 no almoço',
  metadados: null,
  criadoEm: agoraIso,
}

describe('ChatLauncher', () => {
  beforeEach(() => {
    Object.values(toast).forEach((fn) => fn.mockReset())
    Object.values(chatbotService).forEach((fn) => fn.mockReset())
    chatbotService.listarAtalhos.mockResolvedValue([])
    window.localStorage.removeItem('pulso:assistente-oculto')
  })

  const Controlado = () => {
    const [aberto, setAberto] = useState(false)
    return <ChatLauncher aberto={aberto} onAberto={setAberto} />
  }

  const renderLauncher = (url) =>
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={[url]}>
          <Controlado />
        </MemoryRouter>
      </ThemeProvider>
    )

  it('não chama a API enquanto o assistente nunca foi aberto', async () => {
    renderLauncher('/dashboard')
    expect(screen.getByRole('button', { name: 'Falar com o Pulsinho' })).toBeInTheDocument()
    expect(chatbotService.listarAtalhos).not.toHaveBeenCalled()
  })

  it('abre o painel, conversa e fecha mantendo o botão', async () => {
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c9', 'oi'),
      mensagemUsuario: { ...usuario, conteudo: 'oi' },
      resposta: { ...resposta, conteudo: 'Olá! Como posso ajudar?', metadados: { tipo: 'resposta' } },
    })
    renderLauncher('/dashboard')
    await userEvent.click(screen.getByRole('button', { name: 'Falar com o Pulsinho' }))
    expect(await screen.findByRole('dialog', { name: 'Pulsinho' })).toBeInTheDocument()
    expect(chatbotService.listarAtalhos).toHaveBeenCalledTimes(1)

    await userEvent.type(screen.getByLabelText('Mensagem para o assistente'), 'oi{Enter}')
    expect(await screen.findByText('Olá! Como posso ajudar?')).toBeInTheDocument()

    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Pulsinho' })).getByRole('button', {
        name: 'Fechar assistente',
      })
    )
    await waitFor(() => expect(screen.getByRole('button', { name: 'Falar com o Pulsinho' })).toBeInTheDocument())
  })

  it('tem link para a tela cheia e aparece em toda tela, menos na própria conversa', async () => {
    const { unmount } = renderLauncher('/dashboard')
    await userEvent.click(screen.getByRole('button', { name: 'Falar com o Pulsinho' }))
    expect(screen.getByRole('link', { name: 'Abrir em tela cheia' })).toHaveAttribute('href', '/chatbot')
    unmount()

    renderLauncher('/transactions').unmount()
    renderLauncher('/chatbot')
    expect(screen.queryByRole('button', { name: 'Falar com o Pulsinho' })).not.toBeInTheDocument()
  })

  it('pode ser ocultado e trazido de volta', async () => {
    renderLauncher('/dashboard')
    await userEvent.click(screen.getByRole('button', { name: 'Esconder o Pulsinho' }))
    expect(screen.queryByRole('button', { name: 'Falar com o Pulsinho' })).not.toBeInTheDocument()
    expect(window.localStorage.getItem('pulso:assistente-oculto')).toBe('1')

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar o Pulsinho' }))
    expect(screen.getByRole('button', { name: 'Falar com o Pulsinho' })).toBeInTheDocument()
    expect(window.localStorage.getItem('pulso:assistente-oculto')).toBeNull()
  })
})

describe('QuickAddModal', () => {
  beforeEach(() => {
    Object.values(toast).forEach((fn) => fn.mockReset())
    Object.values(chatbotService).forEach((fn) => fn.mockReset())
    chatbotService.listarAtalhos.mockResolvedValue([])
    chatbotService.listarConversas.mockResolvedValue([])
  })

  const renderModal = (props = {}) =>
    render(
      <ThemeProvider>
        <MemoryRouter>
          <QuickAddModal isOpen onClose={vi.fn()} onMudouDados={vi.fn()} {...props} />
        </MemoryRouter>
      </ThemeProvider>
    )

  it('cria a conversa fixa no primeiro envio, mostra a prévia e avisa o Dashboard ao confirmar', async () => {
    const onMudouDados = vi.fn()
    chatbotService.criarConversa.mockResolvedValue(conversa('c9', 'Lançamentos rápidos'))
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c9', 'Lançamentos rápidos'),
      mensagemUsuario: usuario,
      resposta,
    })
    chatbotService.confirmarLancamentos.mockResolvedValue({
      criados: 1,
      falhas: [],
      mensagem: { ...resposta, metadados: { tipo: 'lancamentos', previas: [{ ...previa, status: 'CONFIRMADA' }] } },
    })
    renderModal({ onMudouDados })

    await userEvent.type(await screen.findByLabelText('Mensagem para o assistente'), 'gastei 45 no almoço{Enter}')
    expect(chatbotService.criarConversa).toHaveBeenCalledWith({ titulo: 'Lançamentos rápidos' })
    await waitFor(() =>
      expect(chatbotService.enviarMensagem).toHaveBeenCalledWith({ conversaId: 'c9', mensagem: 'gastei 45 no almoço' })
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Confirmar' }))
    await waitFor(() => expect(onMudouDados).toHaveBeenCalledTimes(1))
    expect(toast.success).toHaveBeenCalledWith('Lançamento registrado!')
  })

  it('reaproveita a conversa de lançamentos rápidos que já existe', async () => {
    chatbotService.listarConversas.mockResolvedValue([conversa('c5', 'Lançamentos rápidos'), conversa('c6', 'Outra')])
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c5', 'Lançamentos rápidos'),
      mensagemUsuario: usuario,
      resposta,
    })
    renderModal()
    await waitFor(() => expect(chatbotService.listarConversas).toHaveBeenCalled())
    await userEvent.type(await screen.findByLabelText('Mensagem para o assistente'), 'gastei 45{Enter}')
    await waitFor(() =>
      expect(chatbotService.enviarMensagem).toHaveBeenCalledWith({ conversaId: 'c5', mensagem: 'gastei 45' })
    )
    expect(chatbotService.criarConversa).not.toHaveBeenCalled()
  })

  it('espera a lista carregar antes de enviar e reaproveita a conversa existente', async () => {
    let liberar
    chatbotService.listarConversas.mockReturnValue(new Promise((resolve) => (liberar = resolve)))
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c5', 'Lançamentos rápidos'),
      mensagemUsuario: usuario,
      resposta,
    })
    renderModal()
    await userEvent.type(await screen.findByLabelText('Mensagem para o assistente'), 'gastei 45{Enter}')
    expect(chatbotService.enviarMensagem).not.toHaveBeenCalled()

    await act(async () => liberar([conversa('c5', 'Lançamentos rápidos')]))
    await waitFor(() =>
      expect(chatbotService.enviarMensagem).toHaveBeenCalledWith({ conversaId: 'c5', mensagem: 'gastei 45' })
    )
    expect(chatbotService.criarConversa).not.toHaveBeenCalled()
  })

  it('cria uma única conversa fixa para envios seguidos de texto e cupom', async () => {
    let liberar
    chatbotService.criarConversa.mockReturnValue(new Promise((resolve) => (liberar = resolve)))
    const troca = { conversa: conversa('c9', 'Lançamentos rápidos'), mensagemUsuario: usuario, resposta }
    chatbotService.enviarMensagem.mockResolvedValue(troca)
    chatbotService.enviarCupom.mockResolvedValue(troca)
    renderModal()

    const campo = await screen.findByLabelText('Mensagem para o assistente')
    await userEvent.type(campo, 'gastei 45{Enter}')
    await userEvent.type(campo, 'gastei 20{Enter}')
    const foto = new File(['x'], 'cupom.png', { type: 'image/png' })
    fireEvent.change(screen.getByLabelText('Foto do cupom'), { target: { files: [foto] } })

    await act(async () => liberar(conversa('c9', 'Lançamentos rápidos')))
    await waitFor(() => expect(chatbotService.enviarMensagem).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(chatbotService.enviarCupom).toHaveBeenCalledWith({ arquivo: foto, conversaId: 'c9' }))
    expect(chatbotService.criarConversa).toHaveBeenCalledTimes(1)
    chatbotService.enviarMensagem.mock.calls.forEach(([dados]) => expect(dados.conversaId).toBe('c9'))
  })

  it('usa a conversa fixa quando o cupom é a primeira ação', async () => {
    chatbotService.criarConversa.mockResolvedValue(conversa('c9', 'Lançamentos rápidos'))
    chatbotService.enviarCupom.mockResolvedValue({
      conversa: conversa('c9', 'Lançamentos rápidos'),
      mensagemUsuario: usuario,
      resposta,
    })
    renderModal()
    await userEvent.upload(await screen.findByLabelText('Foto do cupom'), new File(['x'], 'cupom.png', { type: 'image/png' }))
    await waitFor(() =>
      expect(chatbotService.enviarCupom).toHaveBeenCalledWith({ arquivo: expect.any(File), conversaId: 'c9' })
    )
    expect(chatbotService.criarConversa).toHaveBeenCalledWith({ titulo: 'Lançamentos rápidos' })
  })

  it('segue numa conversa comum quando não consegue criar a conversa fixa', async () => {
    chatbotService.criarConversa.mockRejectedValue(new Error('falhou'))
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c7', 'gastei 45'),
      mensagemUsuario: usuario,
      resposta,
    })
    renderModal()
    const campo = await screen.findByLabelText('Mensagem para o assistente')
    await userEvent.type(campo, 'gastei 45{Enter}')
    await waitFor(() =>
      expect(chatbotService.enviarMensagem).toHaveBeenCalledWith({ conversaId: null, mensagem: 'gastei 45' })
    )
    await screen.findByRole('button', { name: 'Confirmar' })
    await userEvent.type(campo, 'gastei 10{Enter}')
    await waitFor(() =>
      expect(chatbotService.enviarMensagem).toHaveBeenLastCalledWith({ conversaId: 'c7', mensagem: 'gastei 10' })
    )
    expect(chatbotService.criarConversa).toHaveBeenCalledTimes(1)
  })

  it('avisa o Dashboard depois de confirmar um aporte', async () => {
    const onMudouDados = vi.fn()
    const aporte = {
      ...resposta,
      conteudo: 'Vou guardar R$ 200,00. Confirma?',
      metadados: { tipo: 'aporte', acao: { tipo: 'APORTE', status: 'PENDENTE', metaNome: 'Viagem', valor: 200 } },
    }
    chatbotService.criarConversa.mockResolvedValue(conversa('c9', 'Lançamentos rápidos'))
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c9', 'Lançamentos rápidos'),
      mensagemUsuario: usuario,
      resposta: aporte,
    })
    chatbotService.confirmarAcao
      .mockRejectedValueOnce(new Error('falhou'))
      .mockResolvedValueOnce({
        mensagem: { ...aporte, metadados: { tipo: 'aporte', acao: { ...aporte.metadados.acao, status: 'CONFIRMADA' } } },
      })
    renderModal({ onMudouDados })
    await userEvent.type(await screen.findByLabelText('Mensagem para o assistente'), 'guardar 200{Enter}')

    await userEvent.click(await screen.findByRole('button', { name: 'Confirmar' }))
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(onMudouDados).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    await waitFor(() => expect(onMudouDados).toHaveBeenCalledTimes(1))
  })

  it('não monta nada (nem chama a API) enquanto está fechado', () => {
    renderModal({ isOpen: false })
    expect(chatbotService.listarConversas).not.toHaveBeenCalled()
    expect(screen.queryByText('Lançamento rápido')).not.toBeInTheDocument()
  })
})
