import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation, useNavigationType } from 'react-router-dom'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import ChatbotPage from '@/pages/ChatbotPage.jsx'
import * as chatbotService from '@/services/chatbotService.js'

// PULSO-FEAT-108/109/110/113/114: tela do assistente com a API mockada.
const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))
vi.mock('@/services/chatbotService.js', () => ({
  listarConversas: vi.fn(),
  criarConversa: vi.fn(),
  renomearConversa: vi.fn(),
  excluirConversa: vi.fn(),
  listarMensagens: vi.fn(),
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
const mensagem = (id, papel, conteudo, metadados = null, extra = {}) => ({
  id,
  conversaId: 'c1',
  papel,
  conteudo,
  metadados,
  criadoEm: agoraIso,
  ...extra,
})
const previa = (extra = {}) => ({
  id: 'p1',
  tipo: 'DESPESA',
  valor: 45,
  descricao: 'Almoço',
  data: '2026-12-24',
  categoriaNome: 'Alimentação',
  recurso: 'DINHEIRO',
  status: 'PENDENTE',
  ...extra,
})

function LocalizacaoAtual() {
  const { pathname, search } = useLocation()
  const tipo = useNavigationType()
  return (
    <output data-testid="location" data-tipo={tipo}>
      {pathname + search}
    </output>
  )
}

const adiada = () => {
  let resolver
  const promessa = new Promise((resolve) => {
    resolver = resolve
  })
  return { promessa, resolver }
}

const lembrete = (id = 'm2') =>
  mensagem(id, 'assistant', 'Vou criar o lembrete Conta de luz. Confirma?', {
    tipo: 'lembrete',
    acao: { tipo: 'LEMBRETE', status: 'PENDENTE', titulo: 'Conta de luz', dataVencimento: '2026-12-30', valor: 120 },
  })

const renderPagina = (url = '/chatbot') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[url]}>
        <ChatbotPage />
        <LocalizacaoAtual />
      </MemoryRouter>
    </ThemeProvider>
  )

const caixa = () => screen.getByLabelText('Mensagem para o assistente')

describe('ChatbotPage', () => {
  beforeEach(() => {
    Object.values(toast).forEach((fn) => fn.mockReset())
    Object.values(chatbotService).forEach((fn) => fn.mockReset())
    chatbotService.listarConversas.mockResolvedValue([conversa('c1', 'Meu saldo')])
    chatbotService.listarAtalhos.mockResolvedValue([
      { id: 'saldo', rotulo: 'Ver saldo', mensagem: 'Qual é o meu saldo?' },
      { id: 'gastos-mes', rotulo: 'Quanto gastei este mês?', mensagem: 'Quanto gastei este mês?' },
    ])
    chatbotService.listarMensagens.mockResolvedValue({
      conversa: conversa('c1', 'Meu saldo'),
      mensagens: [mensagem('m1', 'user', 'qual meu saldo?'), mensagem('m2', 'assistant', 'Seu saldo é R$ 1.500,50.')],
    })
    if (!window.matchMedia) {
      window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      }))
    }
  })

  it('mostra boas-vindas com os atalhos do perfil e envia o atalho clicado', async () => {
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c2', 'Qual é o meu saldo?'),
      mensagemUsuario: mensagem('m1', 'user', 'Qual é o meu saldo?', null, { conversaId: 'c2' }),
      resposta: mensagem('m2', 'assistant', 'Seu saldo total é R$ 1.500,50.', { tipo: 'resposta' }, { conversaId: 'c2' }),
    })
    renderPagina()
    expect(await screen.findByRole('heading', { name: 'Como posso ajudar?' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Ver saldo' }))

    expect(chatbotService.enviarMensagem).toHaveBeenCalledWith({ conversaId: null, mensagem: 'Qual é o meu saldo?' })
    expect(await screen.findByText('Seu saldo total é R$ 1.500,50.')).toBeInTheDocument()
    // a conversa nova entra no topo do histórico
    expect(within(screen.getByRole('navigation', { name: 'Conversas' })).getByText('Qual é o meu saldo?')).toBeInTheDocument()
  })

  it('abre uma conversa do histórico e continua nela', async () => {
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c1', 'Meu saldo'),
      mensagemUsuario: mensagem('m3', 'user', 'e os gastos?'),
      resposta: mensagem('m4', 'assistant', 'Você gastou R$ 1.200,00.', { tipo: 'resposta' }),
    })
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    expect(await screen.findByText('Seu saldo é R$ 1.500,50.')).toBeInTheDocument()
    expect(chatbotService.listarMensagens).toHaveBeenCalledWith('c1')

    await userEvent.type(caixa(), 'e os gastos?{Enter}')
    expect(chatbotService.enviarMensagem).toHaveBeenCalledWith({ conversaId: 'c1', mensagem: 'e os gastos?' })
    expect(await screen.findByText('Você gastou R$ 1.200,00.')).toBeInTheDocument()
    expect(caixa()).toHaveValue('')
  })

  it('preenche a caixa com a pergunta da URL sem enviar', async () => {
    renderPagina('/chatbot?pergunta=Me%20indique%20conte%C3%BAdos')
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    expect(caixa()).toHaveValue('Me indique conteúdos')
    expect(chatbotService.enviarMensagem).not.toHaveBeenCalled()
  })

  it('consome a pergunta da URL uma vez e não a repete em outras conversas', async () => {
    renderPagina('/chatbot?pergunta=Me%20indique%20conte%C3%BAdos')
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/chatbot$/))
    expect(screen.getByTestId('location')).toHaveAttribute('data-tipo', 'REPLACE')
    expect(caixa()).toHaveValue('Me indique conteúdos')

    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    await screen.findByText('Seu saldo é R$ 1.500,50.')
    expect(caixa()).toHaveValue('')
  })

  it('não mistura a resposta de uma conversa com outra aberta durante o envio', async () => {
    chatbotService.listarConversas.mockResolvedValue([conversa('c1', 'Meu saldo'), conversa('c2', 'Gastos')])
    chatbotService.listarMensagens.mockImplementation(async (id) => ({
      conversa: conversa(id, id),
      mensagens: [mensagem(`m-${id}`, 'assistant', `Histórico de ${id}`, null, { conversaId: id })],
    }))
    const envio = adiada()
    chatbotService.enviarMensagem.mockReturnValueOnce(envio.promessa)
    renderPagina()

    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    await screen.findByText('Histórico de c1')
    await userEvent.type(caixa(), 'oi{Enter}')

    await userEvent.click(screen.getByRole('button', { name: 'Gastos' }))
    await screen.findByText('Histórico de c2')
    await act(async () =>
      envio.resolver({
        conversa: conversa('c1', 'Meu saldo atualizado'),
        mensagemUsuario: mensagem('u1', 'user', 'oi'),
        resposta: mensagem('r1', 'assistant', 'Resposta de c1'),
      })
    )

    expect(screen.queryByText('Resposta de c1')).not.toBeInTheDocument()
    expect(screen.getByText('Histórico de c2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Meu saldo atualizado' })).toBeInTheDocument()

    chatbotService.enviarMensagem.mockResolvedValueOnce({
      conversa: conversa('c2', 'Gastos'),
      mensagemUsuario: mensagem('u2', 'user', 'e agora?', null, { conversaId: 'c2' }),
      resposta: mensagem('r2', 'assistant', 'Resposta de c2', null, { conversaId: 'c2' }),
    })
    await userEvent.type(caixa(), 'e agora?{Enter}')
    expect(chatbotService.enviarMensagem).toHaveBeenLastCalledWith({ conversaId: 'c2', mensagem: 'e agora?' })
    expect(await screen.findByText('Resposta de c2')).toBeInTheDocument()
  })

  it('desabilita a caixa enquanto as mensagens da conversa carregam', async () => {
    const carga = adiada()
    chatbotService.listarMensagens.mockReturnValueOnce(carga.promessa)
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    expect(caixa()).toBeDisabled()
    await act(async () => carga.resolver({ conversa: conversa('c1', 'Meu saldo'), mensagens: [] }))
    expect(caixa()).toBeEnabled()
  })

  it('limpa o carregamento ao excluir a conversa que estava abrindo', async () => {
    chatbotService.listarMensagens.mockReturnValueOnce(new Promise(() => {}))
    chatbotService.excluirConversa.mockResolvedValue()
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Excluir conversa Meu saldo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByRole('heading', { name: 'Como posso ajudar?' })).toBeInTheDocument()
    expect(caixa()).toBeEnabled()
  })

  it('limpa o erro ao excluir a conversa que não abriu', async () => {
    chatbotService.listarMensagens.mockRejectedValueOnce({ response: { status: 404, data: { message: 'Sumiu' } } })
    chatbotService.excluirConversa.mockResolvedValue()
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    await screen.findByText('Sumiu')
    await userEvent.click(screen.getByRole('button', { name: 'Excluir conversa Meu saldo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByRole('heading', { name: 'Como posso ajudar?' })).toBeInTheDocument()
    expect(caixa()).toBeEnabled()
  })

  it('devolve o texto à caixa e avisa quando o envio falha', async () => {
    chatbotService.enviarMensagem.mockRejectedValue({ response: { status: 429 } })
    renderPagina()
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    await userEvent.type(caixa(), 'oi{Enter}')
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/Aguarde um minuto/)))
    expect(caixa()).toHaveValue('oi')
  })

  it('mostra a prévia do lançamento e só grava ao confirmar; depois permite desfazer', async () => {
    const lancamentos = mensagem('m2', 'assistant', 'Entendi: Despesa de R$ 45,00 (Almoço).', { tipo: 'lancamentos', previas: [previa()] })
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c1', 'gastei 45 no almoço'),
      mensagemUsuario: mensagem('m1', 'user', 'gastei 45 no almoço'),
      resposta: lancamentos,
    })
    const confirmada = {
      ...lancamentos,
      metadados: {
        tipo: 'lancamentos',
        previas: [previa({ status: 'CONFIRMADA' })],
        lote: { confirmadoEm: agoraIso, expiraEm: new Date(Date.now() + 3600 * 1000).toISOString(), desfeito: false },
      },
    }
    chatbotService.confirmarLancamentos.mockResolvedValue({ criados: 1, falhas: [], mensagem: confirmada })
    chatbotService.desfazerLancamentos.mockResolvedValue({
      removidas: 1,
      mensagem: { ...confirmada, metadados: { ...confirmada.metadados, previas: [previa({ status: 'DESFEITA' })], lote: { ...confirmada.metadados.lote, desfeito: true } } },
    })

    renderPagina()
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    await userEvent.type(caixa(), 'gastei 45 no almoço{Enter}')

    expect(await screen.findByText('Aguardando confirmação')).toBeInTheDocument()
    expect(screen.getByText('Almoço')).toBeInTheDocument()
    expect(chatbotService.confirmarLancamentos).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    // o cliente manda só os ids, nunca valores
    expect(chatbotService.confirmarLancamentos).toHaveBeenCalledWith({ conversaId: 'c1', mensagemId: 'm2', previaIds: undefined })
    expect(await screen.findByText('Registrado')).toBeInTheDocument()
    expect(toast.success).toHaveBeenCalledWith('Lançamento registrado!')

    await userEvent.click(screen.getByRole('button', { name: 'Desfazer lançamento' }))
    expect(chatbotService.desfazerLancamentos).toHaveBeenCalledWith({ conversaId: 'c1', mensagemId: 'm2' })
    expect(await screen.findByText('Desfeito')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Desfazer lançamento' })).not.toBeInTheDocument()
  })

  it('descartar a prévia não grava nada', async () => {
    const lancamentos = mensagem('m2', 'assistant', 'Entendi.', { tipo: 'lancamentos', previas: [previa()] })
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c1', 'x'),
      mensagemUsuario: mensagem('m1', 'user', 'gastei 45'),
      resposta: lancamentos,
    })
    chatbotService.descartarPendentes.mockResolvedValue({
      mensagem: { ...lancamentos, metadados: { tipo: 'lancamentos', previas: [previa({ status: 'DESCARTADA' })] } },
    })
    renderPagina()
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    await userEvent.type(caixa(), 'gastei 45{Enter}')
    await userEvent.click(await screen.findByRole('button', { name: 'Descartar' }))
    expect(await screen.findByText('Descartado')).toBeInTheDocument()
    expect(chatbotService.confirmarLancamentos).not.toHaveBeenCalled()
  })

  it('mostra falhas parciais ao confirmar vários lançamentos', async () => {
    const lancamentos = mensagem('m2', 'assistant', 'Entendi 2 lançamentos.', {
      tipo: 'lancamentos',
      previas: [previa(), previa({ id: 'p2', descricao: 'Uber', valor: 20 })],
    })
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c1', 'x'),
      mensagemUsuario: mensagem('m1', 'user', 'almoço 45; uber 20'),
      resposta: lancamentos,
    })
    chatbotService.confirmarLancamentos.mockResolvedValue({
      criados: 1,
      falhas: [{ previaId: 'p2', mensagem: 'Data futura' }],
      mensagem: { ...lancamentos, metadados: { tipo: 'lancamentos', previas: [previa({ status: 'CONFIRMADA' }), previa({ id: 'p2', status: 'PENDENTE' })] } },
    })
    renderPagina()
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    await userEvent.type(caixa(), 'almoço 45; uber 20{Enter}')
    await userEvent.click(await screen.findByRole('button', { name: 'Confirmar 2 lançamentos' }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Data futura'))
    expect(toast.success).toHaveBeenCalledWith('Lançamento registrado!')
  })

  it('confirma um aporte proposto pelo assistente', async () => {
    const aporte = mensagem('m2', 'assistant', 'Vou guardar R$ 200,00. Confirma?', {
      tipo: 'aporte',
      acao: { tipo: 'APORTE', status: 'PENDENTE', metaNome: 'Viagem', valor: 200, data: '2026-12-24' },
    })
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c1', 'x'),
      mensagemUsuario: mensagem('m1', 'user', 'guardar 200 na viagem'),
      resposta: aporte,
    })
    chatbotService.confirmarAcao.mockResolvedValue({
      mensagem: { ...aporte, metadados: { tipo: 'aporte', acao: { ...aporte.metadados.acao, status: 'CONFIRMADA' } } },
    })
    renderPagina()
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    await userEvent.type(caixa(), 'guardar 200 na viagem{Enter}')
    expect(await screen.findByText(/Guardar/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    expect(chatbotService.confirmarAcao).toHaveBeenCalledWith({ conversaId: 'c1', mensagemId: 'm2' })
    expect(await screen.findByText('Registrado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver metas' })).toHaveAttribute('href', '/goals')
  })

  it('confirma um lembrete proposto pelo assistente', async () => {
    const proposta = lembrete()
    chatbotService.enviarMensagem.mockResolvedValue({
      conversa: conversa('c1', 'x'),
      mensagemUsuario: mensagem('m1', 'user', 'me lembre da conta de luz'),
      resposta: proposta,
    })
    chatbotService.confirmarAcao.mockResolvedValue({
      mensagem: { ...proposta, metadados: { tipo: 'lembrete', acao: { ...proposta.metadados.acao, status: 'CONFIRMADA' } } },
    })
    renderPagina()
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    await userEvent.type(caixa(), 'luz{Enter}')

    const cartao = await screen.findByLabelText('Ação sugerida')
    expect(cartao).toHaveTextContent('Lembrete "Conta de luz" para 30/12/2026')
    expect(chatbotService.confirmarAcao).not.toHaveBeenCalled()

    await userEvent.click(within(cartao).getByRole('button', { name: 'Confirmar' }))
    expect(chatbotService.confirmarAcao).toHaveBeenCalledWith({ conversaId: 'c1', mensagemId: 'm2' })
    expect(await screen.findByText('Registrado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver calendário' })).toHaveAttribute('href', '/calendar')
  })

  it('mantém o carregamento de cada ação quando duas são confirmadas ao mesmo tempo', async () => {
    const primeira = lembrete('a1')
    const segunda = lembrete('a2')
    chatbotService.listarMensagens.mockResolvedValue({ conversa: conversa('c1', 'Meu saldo'), mensagens: [primeira, segunda] })
    const um = adiada()
    const dois = adiada()
    chatbotService.confirmarAcao.mockReturnValueOnce(um.promessa).mockReturnValueOnce(dois.promessa)
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))

    const [cartaoUm, cartaoDois] = await screen.findAllByLabelText('Ação sugerida')
    await userEvent.click(within(cartaoUm).getByRole('button', { name: 'Confirmar' }))
    await userEvent.click(within(cartaoDois).getByRole('button', { name: 'Confirmar' }))
    expect(within(cartaoUm).getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    expect(within(cartaoDois).getByRole('button', { name: 'Cancelar' })).toBeDisabled()

    await act(async () =>
      dois.resolver({ mensagem: { ...segunda, metadados: { tipo: 'lembrete', acao: { ...segunda.metadados.acao, status: 'CONFIRMADA' } } } })
    )
    expect(within(cartaoUm).getByRole('button', { name: 'Cancelar' })).toBeDisabled()

    await act(async () =>
      um.resolver({ mensagem: { ...primeira, metadados: { tipo: 'lembrete', acao: { ...primeira.metadados.acao, status: 'CONFIRMADA' } } } })
    )
    expect(await screen.findAllByText('Registrado')).toHaveLength(2)
  })

  it('mostra o texto das prévias sem interpretar Markdown', async () => {
    const texto = 'Entendi: Despesa de R$ 45,00 (*Loja* _Centro_).'
    chatbotService.listarMensagens.mockResolvedValue({
      conversa: conversa('c1', 'Meu saldo'),
      mensagens: [
        mensagem('p1', 'assistant', texto, { tipo: 'lancamentos', previas: [previa()] }),
        mensagem('p2', 'assistant', 'Aporte em *Viagem*', { tipo: 'aporte', acao: { tipo: 'APORTE', status: 'PENDENTE', metaNome: 'Viagem', valor: 10 } }),
        { ...lembrete('p3'), conteudo: 'Lembrete _Luz_' },
      ],
    })
    const { container } = renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    expect(await screen.findByText(texto)).toBeInTheDocument()
    expect(screen.getByText('Aporte em *Viagem*')).toBeInTheDocument()
    expect(screen.getByText('Lembrete _Luz_')).toBeInTheDocument()
    expect(container.querySelector('.chat-bubble strong, .chat-bubble em')).toBeNull()
  })

  it('mostra a simulação sem base apenas com o veredito', async () => {
    chatbotService.listarMensagens.mockResolvedValue({
      conversa: conversa('c1', 'Meu saldo'),
      mensagens: [
        mensagem('m2', 'assistant', 'Preciso de pelo menos um mês de receitas e despesas.', {
          tipo: 'simulacao',
          simulacao: { veredito: 'SEM_BASE', parcelas: 1, parcela: 500, valor: 500, total: 500, jurosTotal: 0, sobraMensal: 0, rendaMensal: 0, comprometimento: null, percentualDaSobra: null },
        }),
      ],
    })
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    const cartao = await screen.findByLabelText('Simulação de compra')
    expect(cartao).toHaveTextContent('Sem dados suficientes')
    expect(within(cartao).queryByText('Sobra mensal')).not.toBeInTheDocument()
    expect(within(cartao).queryByText('Total')).not.toBeInTheDocument()
  })

  it('exibe dívidas, simulação e conteúdos como cartões; links abrem em nova aba', async () => {
    const respostas = [
      mensagem('m2', 'assistant', 'Em aberto: te devem R$ 100,00 (1).', {
        tipo: 'consulta',
        dividas: { quantidade: 1, totalMeDevem: 100, totalEuDevo: 0, itens: [{ pessoa: 'João', direcao: 'ME_DEVEM', valorRestante: 100, prazoDevolucao: null }] },
      }),
      mensagem('m4', 'assistant', 'Cabe no seu orçamento.', {
        tipo: 'simulacao',
        simulacao: { veredito: 'CABE', parcelas: 10, parcela: 300, valor: 3000, total: 3000, jurosTotal: 0, sobraMensal: 1000, rendaMensal: 3000, comprometimento: 10, percentualDaSobra: 30 },
      }),
      mensagem('m6', 'assistant', 'Separei alguns vídeos:', {
        tipo: 'conteudo',
        videos: [{ titulo: 'Como montar um orçamento', canal: 'Canal X', miniatura: null, url: 'https://www.youtube.com/watch?v=abc123xyz' }],
        links: [{ tema: 'economizar', url: 'https://www.youtube.com/results?search_query=economizar' }],
      }),
    ]
    chatbotService.listarMensagens.mockResolvedValue({
      conversa: conversa('c1', 'Meu saldo'),
      mensagens: [mensagem('m1', 'user', 'dívidas?'), respostas[0], mensagem('m3', 'user', 'posso comprar?'), respostas[1], mensagem('m5', 'user', 'me indica vídeos'), respostas[2]],
    })
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))

    expect(await screen.findByLabelText('Dívidas em aberto')).toHaveTextContent('João')
    expect(screen.getByLabelText('Simulação de compra')).toHaveTextContent('Cabe no orçamento')
    const video = screen.getByRole('link', { name: /Como montar um orçamento/ })
    expect(video).toHaveAttribute('target', '_blank')
    expect(video).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(screen.getByRole('link', { name: /Buscar no YouTube/ })).toHaveAttribute('href', expect.stringContaining('youtube.com/results'))
  })

  it('selo "Modo limitado" quando a IA está fora do ar', async () => {
    chatbotService.listarMensagens.mockResolvedValue({
      conversa: conversa('c1', 'Meu saldo'),
      mensagens: [mensagem('m2', 'assistant', 'Seu saldo total é R$ 1.500,50.', { tipo: 'resposta', limitado: true })],
    })
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    expect(await screen.findByText('Modo limitado')).toBeInTheDocument()
  })

  it('renderiza o texto do assistente como texto puro (sem HTML)', async () => {
    chatbotService.listarMensagens.mockResolvedValue({
      conversa: conversa('c1', 'Meu saldo'),
      mensagens: [mensagem('m2', 'assistant', '<img src=x onerror=alert(1)> <b>oi</b>', { tipo: 'resposta' })],
    })
    const { container } = renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    expect(await screen.findByText(/<b>oi<\/b>/)).toBeInTheDocument()
    expect(container.querySelector('.chat-bubble img')).toBeNull()
  })

  it('exclui uma conversa depois da confirmação', async () => {
    chatbotService.excluirConversa.mockResolvedValue()
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Excluir conversa Meu saldo' }))
    expect(chatbotService.excluirConversa).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }))
    expect(chatbotService.excluirConversa).toHaveBeenCalledWith('c1')
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Conversa excluída.'))
    expect(screen.queryByRole('button', { name: 'Excluir conversa Meu saldo' })).not.toBeInTheDocument()
  })

  it('renomeia uma conversa', async () => {
    chatbotService.renomearConversa.mockResolvedValue(conversa('c1', 'Orçamento de janeiro'))
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Renomear conversa Meu saldo' }))
    const campo = screen.getByLabelText('Título')
    await userEvent.clear(campo)
    await userEvent.type(campo, 'Orçamento de janeiro')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(chatbotService.renomearConversa).toHaveBeenCalledWith('c1', 'Orçamento de janeiro')
    expect(await screen.findByRole('button', { name: 'Orçamento de janeiro' })).toBeInTheDocument()
  })

  it('envia foto de cupom e rejeita formato inválido sem chamar a API', async () => {
    const resposta = mensagem('m2', 'assistant', 'Li o cupom: Despesa de R$ 87,90.', { tipo: 'lancamentos', previas: [previa({ valor: 87.9 })] })
    chatbotService.enviarCupom.mockResolvedValue({ conversa: conversa('c1', 'Cupom fiscal'), mensagemUsuario: mensagem('m1', 'user', '📷 Enviei a foto de um cupom'), resposta })
    const { container } = renderPagina()
    await screen.findByRole('heading', { name: 'Como posso ajudar?' })
    const entrada = container.querySelector('input[type="file"]')

    await userEvent.upload(entrada, new File(['x'], 'cupom.png', { type: 'image/png' }), { applyAccept: false })
    expect(chatbotService.enviarCupom).toHaveBeenCalledWith({ arquivo: expect.any(File), conversaId: null })
    expect(await screen.findByText(/Li o cupom/)).toBeInTheDocument()

    await userEvent.upload(entrada, new File(['x'], 'cupom.pdf', { type: 'application/pdf' }), { applyAccept: false })
    expect(chatbotService.enviarCupom).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/Formato inválido/)))
  })

  it('avisa quando o histórico não abre', async () => {
    chatbotService.listarMensagens.mockRejectedValue({ response: { status: 404, data: { message: 'Conversa não encontrada' } } })
    renderPagina()
    await userEvent.click(await screen.findByRole('button', { name: 'Meu saldo' }))
    expect(await screen.findByText('Conversa não encontrada')).toBeInTheDocument()
  })
})
