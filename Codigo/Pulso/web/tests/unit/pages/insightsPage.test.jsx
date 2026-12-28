import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import InsightsPage from '@/pages/InsightsPage.jsx'
import * as insightService from '@/services/insightService.js'
import { useInsights } from '@/hooks/useInsights.js'
import { useInsightsPairHeight } from '@/hooks/useInsightsPairHeight.js'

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
  versao: 3,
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
  renda: { referencia: 4170.8, fonte: 'receitas', planejada: 4000, gastoSobreRenda: 208.1 },
  serie: [
    { mes: '2026-11', receitas: 3596, despesas: 13470, saldo: -9874 },
    { mes: '2026-12', receitas: 4170.8, despesas: 8681.45, saldo: -4510.65 },
  ],
  estabelecimentos: [
    {
      nome: 'Imobiliária Central',
      categoria: 'Moradia',
      vezes: 1,
      total: 1300,
      media: 1300,
      percentualDaRenda: 31.17,
      percentualDoMes: 14.97,
    },
  ],
  destinos: [
    { recurso: 'DINHEIRO', valor: 8000, percentual: 92.15 },
    { recurso: 'VR', valor: 681.45, percentual: 7.85 },
  ],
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
  impactoMetas: {
    economiaMensal: 100,
    metas: [
      {
        metaId: 'meta-1',
        nome: 'Reserva de emergência',
        restante: 2000,
        ritmoMensal: 400,
        ritmoFonte: 'aportes',
        mesesNoRitmo: 5,
        mesesComEconomia: 4,
        mesesAntecipados: 1,
      },
    ],
  },
  ...sobrescrever,
})

function LocalizacaoAtual() {
  const { pathname, search } = useLocation()
  return <output data-testid="location">{pathname + search}</output>
}

const adiada = () => {
  let resolver
  const promessa = new Promise((resolve) => {
    resolver = resolve
  })
  return { promessa, resolver }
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

  it('mostra os cards do painel: renda, destinos, últimos meses e impacto nas metas', async () => {
    renderPagina()
    const destinos = await screen.findByRole('region', { name: 'Destinos do dinheiro' })
    expect(within(destinos).getByText('Imobiliária Central')).toBeInTheDocument()
    expect(within(destinos).getByText('Vale-Refeição')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /208,1% da renda já foi gasto/ })).toBeInTheDocument()

    expect(screen.getByRole('region', { name: 'Últimos meses' })).toBeInTheDocument()

    const impacto = screen.getByRole('region', { name: 'Impacto nas suas metas' })
    expect(within(impacto).getByText('Reserva de emergência')).toBeInTheDocument()
    expect(within(impacto).getByRole('img', { name: /5 meses no ritmo atual e 4 meses com a economia/ })).toBeInTheDocument()
  })

  it('não mostra a previsão guardada em um mês fechado', async () => {
    insightService.obterPainel.mockResolvedValue(painel({ mes: '2026-11', mesAtual: false }))
    renderPagina('/insights?mes=2026-11')
    await screen.findByText('Seu mês pede atenção.')
    expect(screen.queryByText('Como o mês deve fechar')).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Previsão do mês/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Aplicar sugestão' })).not.toBeInTheDocument()
  })

  it('anuncia o estado do checklist e os valores dos últimos meses', async () => {
    renderPagina()
    const serie = await screen.findByRole('img', { name: /Receitas e despesas dos últimos meses/ })
    expect(serie).toHaveAccessibleName(/novembro de 2026: receitas R\$\s?3\.596,00, despesas R\$\s?13\.470,00/)

    const saude = screen.getByRole('region', { name: 'Saúde financeira' })
    const [pendente, cumprido] = within(saude).getAllByRole('listitem')
    expect(pendente).toHaveTextContent('Pendente: Despesas superaram receitas neste mês')
    expect(cumprido).toHaveTextContent('Cumprido: Progresso médio das metas ativas: 32%')
  })

  it('colore o score com as mesmas faixas do Dashboard', async () => {
    const base = painel()
    insightService.obterPainel.mockResolvedValue(painel({ score: { ...base.score, score: 65, label: 'Bom' } }))
    const { container } = renderPagina()
    await screen.findByText('Seu mês pede atenção.')
    expect(container.querySelector('.insights-gauge').style.getPropertyValue('--insights-gauge')).toBe('#84CC16')
    expect(container.querySelector('.insights-score__badge').style.getPropertyValue('--insights-gauge')).toBe('#84CC16')
  })

  it('desabilita as ações das sugestões enquanto outro mês carrega', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByText('Crie um limite para Moradia')
    const proximo = adiada()
    insightService.obterPainel.mockReturnValueOnce(proximo.promessa)

    await user.click(screen.getByRole('button', { name: 'Mês anterior' }))
    expect(screen.getByRole('button', { name: 'Aplicar sugestão' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Dispensar' })).toBeDisabled()

    await act(async () => proximo.resolver(painel({ mes: '2026-11', mesAtual: false })))
    expect(await screen.findByText(/sugestões só para consulta/)).toBeInTheDocument()
  })

  it('desabilita as ações das sugestões durante a regeneração', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const novo = adiada()
    insightService.regenerarPainel.mockReturnValueOnce(novo.promessa)
    renderPagina()
    await screen.findByText('Crie um limite para Moradia')

    await user.click(screen.getByRole('button', { name: /Regenerar/ }))
    expect(screen.getByRole('button', { name: 'Aplicar sugestão' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Dispensar' })).toBeDisabled()

    await act(async () => novo.resolver(painel()))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Aplicar sugestão' })).toBeEnabled())
  })

  it('mantém as ações desabilitadas quando o painel exibido é de outro mês', async () => {
    insightService.obterPainel.mockResolvedValue(painel({ mes: '2026-11' }))
    renderPagina()
    expect(await screen.findByRole('button', { name: 'Aplicar sugestão' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Dispensar' })).toBeDisabled()
  })

  it('envia o mês do painel e não altera o painel de outro mês', async () => {
    const wrapper = ({ children }) => <MemoryRouter initialEntries={['/insights']}>{children}</MemoryRouter>
    const { result } = renderHook(() => useInsights(), { wrapper })
    await waitFor(() => expect(result.current.painel?.mes).toBe('2026-12'))

    const aplicacao = adiada()
    insightService.aplicarSugestao.mockReturnValueOnce(aplicacao.promessa)
    insightService.obterPainel.mockResolvedValueOnce(painel({ mes: '2026-11', mesAtual: false }))

    let pendente
    act(() => {
      pendente = result.current.aplicarSugestao('ORCAMENTO:cat-1')
    })
    expect(insightService.aplicarSugestao).toHaveBeenCalledWith({ mes: '2026-12', chave: 'ORCAMENTO:cat-1' })

    act(() => result.current.setMes('2026-11'))
    await waitFor(() => expect(result.current.painel?.mes).toBe('2026-11'))

    await act(async () => {
      aplicacao.resolver({ status: 'APLICADA', referenciaId: 'x' })
      await pendente
    })
    expect(result.current.painel.sugestoes[0].status).toBe('PENDENTE')
  })

  it('usa o mês do painel exibido ao dispensar', async () => {
    insightService.obterPainel.mockResolvedValueOnce(painel({ mes: '2026-11' }))
    const wrapper = ({ children }) => <MemoryRouter initialEntries={['/insights']}>{children}</MemoryRouter>
    const { result } = renderHook(() => useInsights(), { wrapper })
    await waitFor(() => expect(result.current.painel?.mes).toBe('2026-11'))
    await act(async () => {
      await result.current.dispensarSugestao('ORCAMENTO:cat-1')
    })
    expect(insightService.dispensarSugestao).toHaveBeenCalledWith({ mes: '2026-11', chave: 'ORCAMENTO:cat-1' })
  })

  it('recalcula a altura dos pares quando o painel muda', () => {
    const original = window.matchMedia
    window.matchMedia = vi.fn().mockReturnValue({ matches: true })
    const raiz = document.createElement('div')
    raiz.className = 'insights-page'
    raiz.innerHTML = '<div class="insights-grid"><div class="insights-card"></div><div class="insights-card"></div></div>'
    document.body.appendChild(raiz)
    const cards = [...raiz.querySelectorAll('.insights-card')]
    let altura = 200
    cards.forEach((card) => Object.defineProperty(card, 'offsetHeight', { get: () => altura }))

    const { rerender, unmount } = renderHook(({ dados }) => useInsightsPairHeight(true, dados), {
      initialProps: { dados: painel() },
    })
    expect(cards[0].style.height).toBe('200px')
    altura = 320
    rerender({ dados: painel({ mes: '2026-11' }) })
    expect(cards[0].style.height).toBe('320px')

    unmount()
    raiz.remove()
    window.matchMedia = original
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
