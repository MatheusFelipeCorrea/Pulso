import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import InsightsPage from '@/pages/InsightsPage.jsx'
import * as insightService from '@/services/insightService.js'

// PULSO-FEAT-075/116/117: tela de Insights com a API mockada.
const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))
vi.mock('@/services/insightService.js', () => ({
  obterPainel: vi.fn(),
  regenerarPainel: vi.fn(),
  obterHistoricoScore: vi.fn(),
  aplicarSugestao: vi.fn(),
  dispensarSugestao: vi.fn(),
}))

const painel = (sobrescrever = {}) => ({
  versao: 1,
  mes: '2026-12',
  mesAtual: true,
  semDados: false,
  geradoPor: 'ia',
  atualizadoEm: '2026-12-23T15:00:00.000Z',
  resumo: {
    receitas: 4170.8,
    despesas: 8681.45,
    saldo: -4510.65,
    variacaoDespesas: -35.55,
    variacaoReceitas: 15.98,
    texto: 'Você recebeu mais, mas ainda gasta acima do que entra.',
  },
  serie: [],
  categorias: [
    {
      categoriaId: 'cat-1',
      nome: 'Moradia',
      atual: 1300,
      mediaAnteriores: 650,
      variacaoMedia: 100,
      comentario: '100% acima da sua média dos últimos 3 meses.',
    },
  ],
  score: {
    score: 30,
    label: 'Atenção',
    mensagem: 'Há oportunidades para melhorar.',
    comentario: 'Seu mês pede atenção.',
    checklist: [
      { id: 'fluxo', ok: false, texto: 'Despesas superaram receitas neste mês' },
      { id: 'metas', ok: true, texto: 'Progresso médio das metas ativas: 32%' },
    ],
  },
  projecoes: {
    saldoInicial: 100,
    base: { receitaMedia: 3000, despesaMedia: 2500 },
    cenarios: [
      {
        id: 'otimista',
        rotulo: 'Otimista',
        saldoMensal: 800,
        horizontes: [
          { meses: 3, saldo: 2500 },
          { meses: 6, saldo: 4900 },
          { meses: 12, saldo: 9700 },
        ],
      },
      {
        id: 'atual',
        rotulo: 'Ritmo atual',
        saldoMensal: 500,
        horizontes: [
          { meses: 3, saldo: 1600 },
          { meses: 6, saldo: 3100 },
          { meses: 12, saldo: 6100 },
        ],
      },
      {
        id: 'pessimista',
        rotulo: 'Pessimista',
        saldoMensal: -100,
        horizontes: [
          { meses: 3, saldo: -200 },
          { meses: 6, saldo: -500 },
          { meses: 12, saldo: -1100 },
        ],
      },
    ],
    diasAteNegativo: null,
  },
  alertas: [
    { tipo: 'ORCAMENTO_ESTOURADO', severidade: 'alta', texto: 'O orçamento de Lazer passou do limite (782% usado).' },
  ],
  sugestoes: [
    {
      chave: 'ORCAMENTO:cat-1',
      tipo: 'ORCAMENTO',
      titulo: 'Crie um limite para Moradia',
      texto: 'Um limite ajuda a segurar o gasto.',
      economiaMensal: 100,
      status: 'PENDENTE',
      acao: { tipo: 'ORCAMENTO', resumo: 'Criar orçamento de R$ 700,00 para Moradia em 2026-12', params: {} },
    },
    {
      chave: 'GERAL:regra-1',
      tipo: 'GERAL',
      titulo: 'Segure Lazer',
      texto: 'Volte à média.',
      economiaMensal: 0,
      status: 'PENDENTE',
      acao: null,
    },
  ],
  previsao: {
    diasRestantes: 7,
    despesasAteHoje: 8681.45,
    despesasPrevistas: 10944.19,
    receitasPrevistas: 4170.8,
    resultadoPrevisto: -6773.39,
    saldoPrevistoFimMes: -62327.75,
    assinaturasPendentes: 0,
    confianca: 'alta',
  },
  anomalias: [
    { tipo: 'CATEGORIA_ACIMA', texto: 'Possível exagero em Lazer: R$ 781,82 neste mês contra uma média de R$ 296,04.' },
  ],
  assinaturas: {
    itens: [
      {
        nome: 'Academia Smart Fit',
        chave: 'academia',
        valorMedio: 89.9,
        diaCobranca: 5,
        proximaPrevista: '2027-01-05',
        custoAnual: 1078.8,
      },
    ],
    totalMensal: 89.9,
  },
  impactoMetas: null,
  ...sobrescrever,
})

function LocalizacaoAtual() {
  const { pathname, search } = useLocation()
  return <output data-testid="location">{pathname + search}</output>
}

const renderPagina = (url = '/insights') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[url]}>
        <InsightsPage />
        <LocalizacaoAtual />
      </MemoryRouter>
    </ThemeProvider>
  )

describe('InsightsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 23, 12, 0, 0))
    Object.values(toast).forEach((fn) => fn.mockReset())
    insightService.obterPainel.mockReset().mockResolvedValue(painel())
    insightService.regenerarPainel.mockReset().mockResolvedValue(painel({ geradoPor: 'regras' }))
    insightService.obterHistoricoScore.mockReset().mockResolvedValue([
      { data: '2026-12-01', score: 20 },
      { data: '2026-12-02', score: 30 },
    ])
    insightService.aplicarSugestao
      .mockReset()
      .mockResolvedValue({ status: 'APLICADA', tipo: 'ORCAMENTO', referenciaId: 'x', jaAplicada: false })
    insightService.dispensarSugestao
      .mockReset()
      .mockResolvedValue({ status: 'DISPENSADA', tipo: 'GERAL', referenciaId: null })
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
  afterEach(() => vi.useRealTimers())

  it('busca o painel do mês atual e mostra score, resumo e selo de IA', async () => {
    renderPagina()
    expect(await screen.findByRole('heading', { level: 1, name: 'Insights' })).toBeInTheDocument()
    await waitFor(() => expect(insightService.obterPainel).toHaveBeenCalledWith({ mes: '2026-12' }, expect.anything()))
    expect(await screen.findByText('Seu mês pede atenção.')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Você recebeu mais, mas ainda gasta acima do que entra. O primeiro passo: crie um limite para Moradia.'
      )
    ).toBeInTheDocument()
    expect(screen.getByText(/A cada R\$ 100 que entraram/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Para onde o dinheiro foi' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Gastos que pesam e passam despercebidos' })).toBeInTheDocument()
    expect(screen.getByText('Gerado com IA')).toBeInTheDocument()
    expect(screen.getByText('O orçamento de Lazer passou do limite (782% usado).')).toBeInTheDocument()
    expect(screen.getByText(/Possível exagero em Lazer/)).toBeInTheDocument()
    expect(screen.getByText('Academia Smart Fit')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Cenário Otimista' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Cenário Ritmo atual' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Cenário Pessimista' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Previsão do mês/ })).toBeInTheDocument()
  })

  it('usa o mês da URL e mostra o selo "por regras" quando a IA não foi usada', async () => {
    insightService.obterPainel.mockResolvedValue(
      painel({ mes: '2026-11', mesAtual: false, geradoPor: 'regras', previsao: null })
    )
    renderPagina('/insights?mes=2026-11')
    expect(await screen.findByText('Gerado por regras')).toBeInTheDocument()
    expect(insightService.obterPainel).toHaveBeenCalledWith({ mes: '2026-11' }, expect.anything())
    // mês passado: sem previsão e sem botões de aplicar
    expect(screen.queryByText('Como o mês deve fechar')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Aplicar sugestão' })).not.toBeInTheDocument()
    expect(screen.getByText(/sugestões só para consulta/)).toBeInTheDocument()
  })

  it('navega entre meses pela seta e sincroniza a URL', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Seu mês pede atenção.')
    await user.click(screen.getByRole('button', { name: 'Mês anterior' }))
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/insights?mes=2026-11'))
    await waitFor(() => expect(insightService.obterPainel).toHaveBeenCalledWith({ mes: '2026-11' }, expect.anything()))
    expect(screen.getByRole('button', { name: 'Próximo mês' })).toBeEnabled()
  })

  it('não deixa ir além do mês atual', async () => {
    renderPagina()
    await screen.findByText('Seu mês pede atenção.')
    expect(screen.getByRole('button', { name: 'Próximo mês' })).toBeDisabled()
  })

  it('regenera o painel e avisa com toast', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Seu mês pede atenção.')
    await user.click(screen.getByRole('button', { name: /Regenerar/ }))
    await waitFor(() => expect(insightService.regenerarPainel).toHaveBeenCalledWith({ mes: '2026-12' }))
    expect(await screen.findByText('Gerado por regras')).toBeInTheDocument()
    expect(toast.success).toHaveBeenCalledWith('Insights atualizados.')
  })

  it('mostra o erro do freio de requisições ao regenerar', async () => {
    insightService.regenerarPainel.mockRejectedValue({ response: { status: 429 } })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Seu mês pede atenção.')
    await user.click(screen.getByRole('button', { name: /Regenerar/ }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/Aguarde um minuto/)))
  })

  it('aplica a sugestão só depois de confirmar no modal', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Crie um limite para Moradia')

    await user.click(screen.getByRole('button', { name: 'Aplicar sugestão' }))
    const modal = await screen.findByRole('dialog')
    expect(within(modal).getByText('Criar orçamento de R$ 700,00 para Moradia em 2026-12')).toBeInTheDocument()
    expect(insightService.aplicarSugestao).not.toHaveBeenCalled()

    await user.click(within(modal).getByRole('button', { name: 'Confirmar' }))
    await waitFor(() =>
      expect(insightService.aplicarSugestao).toHaveBeenCalledWith({ mes: '2026-12', chave: 'ORCAMENTO:cat-1' })
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(toast.success).toHaveBeenCalledWith('Sugestão aplicada!')
    expect(screen.getByText('Aplicada')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver onde foi criada' })).toHaveAttribute('href', '/budget')
  })

  it('mantém o modal aberto e mostra o motivo quando a API recusa a sugestão', async () => {
    insightService.aplicarSugestao.mockRejectedValue({
      response: { status: 409, data: { message: 'Esta categoria já tem orçamento neste mês' } },
    })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Crie um limite para Moradia')
    await user.click(screen.getByRole('button', { name: 'Aplicar sugestão' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Confirmar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Esta categoria já tem orçamento neste mês')
  })

  it('cancelar o modal não cria nada', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Crie um limite para Moradia')
    await user.click(screen.getByRole('button', { name: 'Aplicar sugestão' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(insightService.aplicarSugestao).not.toHaveBeenCalled()
  })

  it('dispensa uma sugestão', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Crie um limite para Moradia')
    await user.click(screen.getByRole('button', { name: 'Dispensar' }))
    await waitFor(() =>
      expect(insightService.dispensarSugestao).toHaveBeenCalledWith({ mes: '2026-12', chave: 'ORCAMENTO:cat-1' })
    )
    expect(await screen.findByText('Dispensada')).toBeInTheDocument()
  })

  it('sem movimentações mostra o estado vazio, sem os blocos de análise', async () => {
    insightService.obterPainel.mockResolvedValue({
      semDados: true,
      mes: '2026-12',
      mesAtual: true,
      geradoPor: 'regras',
    })
    renderPagina()
    expect(await screen.findByText('Sem movimentações em dezembro de 2026')).toBeInTheDocument()
    expect(screen.queryByText('Saúde financeira')).not.toBeInTheDocument()
  })

  it('mostra erro com opção de tentar de novo', async () => {
    insightService.obterPainel.mockRejectedValueOnce({ response: { data: { message: 'Serviço fora do ar' } } })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    expect(await screen.findByText('Serviço fora do ar')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Tentar novamente/ }))
    expect(await screen.findByText('Seu mês pede atenção.')).toBeInTheDocument()
  })

  it('o atalho do assistente leva ao chatbot com a pergunta pronta', async () => {
    renderPagina()
    const link = await screen.findByRole('link', { name: 'Pedir ao assistente' })
    expect(link.getAttribute('href')).toMatch(/^\/chatbot\?pergunta=/)
  })
})
