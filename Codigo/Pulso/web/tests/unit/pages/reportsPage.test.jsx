import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import ReportsPage from '@/pages/ReportsPage.jsx'
import * as reportService from '@/services/reportService.js'

// PULSO-TASK-248: tela de relatórios (PULSO-FEAT-101), com a API mockada.
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }),
}))
vi.mock('@/store/hooks', () => ({
  useAppSelector: (seletor) => seletor({ auth: { user: { nome: 'Matheus' } } }),
}))
vi.mock('@/services/reportService.js', () => ({
  obterResumo: vi.fn(),
  obterAnaliseCategoria: vi.fn(),
  listarTransacoesExportacao: vi.fn(),
}))

const categoria = { id: 'cat-1', nome: 'Moradia', cor: '#7C3AED', icone: 'Home' }

const resumo = (sobrescrever = {}) => ({
  periodo: {
    tipo: 'mes',
    rotulo: 'Dezembro/2026',
    inicio: '2026-12-01',
    fim: '2026-12-31',
    meses: ['2026-12'],
    anterior: { rotulo: 'Novembro/2026' },
  },
  comparativo: {
    receitas: { atual: '4170.80', anterior: '3595.00', variacaoPercentual: 16 },
    despesas: { atual: '8681.45', anterior: '13478.00', variacaoPercentual: -35.6 },
    saldo: { atual: '-4510.65', anterior: '-9873.71', variacaoValor: '5363.06', variacaoPercentual: null },
  },
  serieMensal: [
    { mes: '2026-11', receitas: '3595.00', despesas: '13478.00', saldo: '-9883.00', saldoAcumulado: '-9883.00' },
    { mes: '2026-12', receitas: '4170.80', despesas: '8681.45', saldo: '-4510.65', saldoAcumulado: '-14393.65' },
  ],
  gastosPorRecurso: [
    { recurso: 'DINHEIRO', valor: '7000.00', percentual: 80.63 },
    { recurso: 'VA', valor: '1681.45', percentual: 19.37 },
    { recurso: 'VR', valor: '0.00', percentual: 0 },
    { recurso: 'VT', valor: '0.00', percentual: 0 },
    { recurso: 'POUPANCA', valor: '0.00', percentual: 0 },
  ],
  maioresGastos: [
    { id: 't1', descricao: 'Aluguel do quarto', valor: '650.00', data: '2026-12-08', recurso: 'DINHEIRO', categoria },
    { id: 't2', descricao: 'Cabo USB-C', valor: '339.97', data: '2026-12-03', recurso: 'VA', categoria },
  ],
  metricas: {
    mediaDiaria: '377.45',
    diaMaisCaro: { data: '2026-12-08', total: '1514.00' },
    categoriaQueMaisCresceu: {
      categoria,
      atual: '3000.00',
      anterior: '2000.00',
      variacaoValor: '1000.00',
      variacaoPercentual: 50,
    },
  },
  categoriasDisponiveis: [{ ...categoria, total: '3000.00' }],
  ...sobrescrever,
})

const analiseCategoria = {
  periodo: { rotulo: 'Dezembro/2026' },
  categoria,
  total: '3000.00',
  mediaMensal: '1500.00',
  atual: '3000.00',
  anterior: '2000.00',
  variacaoPercentual: 50,
  serie: [
    { mes: '2026-11', valor: '2000.00' },
    { mes: '2026-12', valor: '3000.00' },
  ],
}

function LocalizacaoAtual() {
  const { pathname, search } = useLocation()
  return <output data-testid="location">{pathname + search}</output>
}

const renderPagina = (url = '/reports') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[url]}>
        <ReportsPage />
        <LocalizacaoAtual />
      </MemoryRouter>
    </ThemeProvider>
  )

describe('ReportsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 23, 12, 0, 0))
    reportService.obterResumo.mockReset().mockResolvedValue(resumo())
    reportService.obterAnaliseCategoria.mockReset().mockResolvedValue(analiseCategoria)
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

  it('abre no mês atual e busca o resumo desse período', async () => {
    renderPagina()
    expect(await screen.findByRole('heading', { level: 1, name: 'Relatórios' })).toBeInTheDocument()
    await waitFor(() =>
      expect(reportService.obterResumo).toHaveBeenCalledWith(
        { periodo: 'mes', mes: '2026-12' },
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      )
    )
    expect(await screen.findByText('Dezembro/2026 comparado com Novembro/2026')).toBeInTheDocument()
  })

  it('mostra o comparativo de receitas, despesas e saldo com a variação', async () => {
    renderPagina()
    const grupo = await screen.findByRole('group', { name: 'Comparativo com o período anterior' })
    const cards = within(grupo).getAllByRole('article')
    expect(cards).toHaveLength(3)
    expect(cards[0]).toHaveAccessibleName(/Receitas: .*4\.170,80.*\+16%.*Novembro\/2026/)
    expect(cards[1]).toHaveAccessibleName(/Despesas: .*8\.681,45.*−35,6%/)
    expect(cards[2]).toHaveAccessibleName(/Resultado: .*4\.510,65.*\+.*5\.363,06/)
  })

  it('cada bloco tem um título (heading) próprio', async () => {
    renderPagina()
    await screen.findByRole('group', { name: 'Comparativo com o período anterior' })
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(titulos).toEqual([
      'Resumo do período',
      'Receitas x Despesas',
      'Gastos por recurso',
      'Evolução do saldo',
      'Métricas rápidas',
      'Análise por categoria',
      'Maiores gastos',
    ])
  })

  it('lista os maiores gastos e o link leva às despesas do período em /transactions', async () => {
    renderPagina()
    const lista = await screen.findByRole('list', { name: 'Maiores gastos do período' })
    expect(within(lista).getByText('Aluguel do quarto')).toBeInTheDocument()
    expect(within(lista).getByText('Cabo USB-C')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ver todos/ })).toHaveAttribute(
      'href',
      '/transactions?tipo=DESPESA&inicio=2026-12-01&fim=2026-12-31'
    )
  })

  it('mostra as métricas rápidas', async () => {
    renderPagina()
    expect(await screen.findByText(/377,45\/dia/)).toBeInTheDocument()
    expect(screen.getByText(/1\.514,00 gastos no dia/)).toBeInTheDocument()
    expect(screen.getAllByText('08/12').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Moradia').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/\+50%/).length).toBeGreaterThan(0)
  })

  it('gastos por recurso mostra os recursos sem gasto como "Sem gastos"', async () => {
    renderPagina()
    expect(await screen.findByText('Vale-Alimentação')).toBeInTheDocument()
    expect(screen.getAllByText('Sem gastos').length).toBeGreaterThanOrEqual(3)
  })

  it('a análise por categoria busca a série da primeira categoria', async () => {
    renderPagina()
    await waitFor(() =>
      expect(reportService.obterAnaliseCategoria).toHaveBeenCalledWith(
        'cat-1',
        { periodo: 'mes', mes: '2026-12' },
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      )
    )
    expect(await screen.findByRole('img', { name: /Gastos com Moradia por mês/ })).toBeInTheDocument()
    expect(screen.getByText('Média/mês')).toBeInTheDocument()
  })

  it('trocar o período pelas abas recarrega os blocos e atualiza a URL', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByRole('group', { name: 'Comparativo com o período anterior' })

    await user.click(screen.getByRole('radio', { name: 'Últimos 3 meses' }))

    await waitFor(() =>
      expect(reportService.obterResumo).toHaveBeenLastCalledWith({ periodo: '3m', mes: '2026-12' }, expect.anything())
    )
    expect(screen.getByTestId('location')).toHaveTextContent('/reports?periodo=3m&mes=2026-12')
  })

  it('lê o período da URL', async () => {
    renderPagina('/reports?periodo=ano&ano=2025')
    await waitFor(() =>
      expect(reportService.obterResumo).toHaveBeenCalledWith({ periodo: 'ano', ano: '2025' }, expect.anything())
    )
    expect(screen.getByRole('radio', { name: 'Ano inteiro' })).toBeChecked()
  })

  it('período sem movimentação mostra o estado vazio nos blocos', async () => {
    reportService.obterResumo.mockResolvedValue(
      resumo({
        comparativo: {
          receitas: { atual: '0.00', anterior: '0.00', variacaoPercentual: null },
          despesas: { atual: '0.00', anterior: '0.00', variacaoPercentual: null },
          saldo: { atual: '0.00', anterior: '0.00', variacaoValor: '0.00', variacaoPercentual: null },
        },
        serieMensal: [{ mes: '2026-12', receitas: '0.00', despesas: '0.00', saldo: '0.00', saldoAcumulado: '0.00' }],
        gastosPorRecurso: [{ recurso: 'DINHEIRO', valor: '0.00', percentual: 0 }],
        maioresGastos: [],
        categoriasDisponiveis: [],
        metricas: { mediaDiaria: '0.00', diaMaisCaro: null, categoriaQueMaisCresceu: null },
      })
    )
    renderPagina()
    expect(await screen.findAllByText('Sem movimentações neste período.')).not.toHaveLength(0)
    expect(screen.getAllByText('Nenhuma despesa neste período.').length).toBeGreaterThan(0)
    expect(screen.getByText('Nenhuma categoria com gastos neste período.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Ver todos/ })).not.toBeInTheDocument()
  })

  it('se trocar o período falhar, o Exportar fica desabilitado (não exporta o resumo antigo)', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByRole('group', { name: 'Comparativo com o período anterior' })
    expect(screen.getByRole('button', { name: /exportar/i })).toBeEnabled()

    reportService.obterResumo.mockRejectedValueOnce({ response: { data: { message: 'Falha ao gerar o relatório.' } } })
    await user.click(screen.getByRole('radio', { name: 'Últimos 3 meses' }))

    await waitFor(() => expect(screen.getByRole('button', { name: /exportar/i })).toBeDisabled())
  })

  it('erro da API mostra a mensagem com "Tentar novamente" e recarrega', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    reportService.obterResumo
      .mockRejectedValueOnce({ response: { data: { message: 'Falha ao gerar o relatório.' } } })
      .mockResolvedValue(resumo())
    renderPagina()

    const botoes = await screen.findAllByRole('button', { name: /Tentar novamente/ })
    expect(screen.getAllByText('Falha ao gerar o relatório.').length).toBeGreaterThan(0)

    await user.click(botoes[0])
    expect(await screen.findByRole('group', { name: 'Comparativo com o período anterior' })).toBeInTheDocument()
    expect(reportService.obterResumo).toHaveBeenCalledTimes(2)
  })

  it('alterna a evolução do saldo entre "Do mês" e "Acumulado"', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderPagina()
    await screen.findByRole('group', { name: 'Comparativo com o período anterior' })

    const doMes = screen.getByRole('radio', { name: 'Saldo do mês' })
    const acumulado = screen.getByRole('radio', { name: 'Saldo acumulado' })
    expect(doMes).toBeChecked()

    await user.click(acumulado)
    expect(acumulado).toBeChecked()
    expect(doMes).not.toBeChecked()
  })
})
