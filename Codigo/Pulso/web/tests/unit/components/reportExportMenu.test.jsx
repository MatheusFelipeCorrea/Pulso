import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cwd } from 'node:process'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReportExportMenu } from '@/components/features/reports/ReportExportMenu.jsx'
import { listarTransacoesExportacao } from '@/services/reportService.js'
import { baixarArquivo } from '@/utils/reports/downloadArquivo.js'
import { pdf } from '@react-pdf/renderer'
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }))

vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))
vi.mock('@/store/hooks', () => ({
  useAppSelector: (seletor) => seletor({ auth: { user: { nome: 'Matheus Felipe' } } }),
}))
vi.mock('@/services/reportService.js', () => ({ listarTransacoesExportacao: vi.fn() }))
vi.mock('@/utils/reports/downloadArquivo.js', () => ({ baixarArquivo: vi.fn() }))
vi.mock('@/utils/reports/reportChartImages.js', async (importOriginal) => ({
  ...(await importOriginal()),
  gerarImagensGraficos: vi.fn(async () => ({ fluxo: null, saldoMes: null, saldoAcumulado: null })),
  carregarLogoPulso: vi.fn(async () => null),
}))
vi.mock('@/utils/reports/reportPdfDocument.jsx', () => ({ ReportPdfDocument: () => null }))
vi.mock('@react-pdf/renderer', () => ({
  pdf: vi.fn(() => ({ toBlob: async () => new Blob(['%PDF-'], { type: 'application/pdf' }) })),
}))

const RESUMO = {
  periodo: { rotulo: 'Dezembro 2026', meses: ['2026-12'], anterior: { rotulo: 'Novembro 2026' } },
  comparativo: {
    receitas: { atual: '10.00', anterior: '0.00', variacaoPercentual: null },
    despesas: { atual: '5.00', anterior: '0.00', variacaoPercentual: null },
    saldo: { atual: '5.00', anterior: '0.00', variacaoValor: '5.00', variacaoPercentual: null },
  },
  serieMensal: [{ mes: '2026-12', receitas: '10.00', despesas: '5.00', saldo: '5.00', saldoAcumulado: '5.00' }],
  gastosPorRecurso: [],
  maioresGastos: [],
  metricas: { mediaDiaria: '0.16', diaMaisCaro: null, categoriaQueMaisCresceu: null },
  categoriasDisponiveis: [],
}

const TRANSACAO = {
  id: 't1',
  data: '2026-12-05',
  descricao: 'Mercado',
  tipo: 'DESPESA',
  valor: '5.00',
  recurso: 'DINHEIRO',
  recursoDestino: null,
  categoria: null,
  tags: [],
}

function renderMenu(props = {}) {
  const filtro = { periodo: 'mes', mes: '2026-12', ano: '2026' }
  return render(
    <ReportExportMenu filtro={filtro} params={{ periodo: 'mes', mes: '2026-12' }} resumo={RESUMO} {...props} />
  )
}

async function escolher(user, nome) {
  await user.click(screen.getByRole('button', { name: /exportar/i }))
  await user.click(screen.getByRole('menuitem', { name: nome }))
}

describe('ReportExportMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    listarTransacoesExportacao.mockResolvedValue({ total: 1, transacoes: [TRANSACAO] })
  })

  it('abre o menu com os 3 formatos e navega pelo teclado', async () => {
    const user = userEvent.setup()
    renderMenu()
    const gatilho = screen.getByRole('button', { name: /exportar/i })
    expect(gatilho).toHaveAttribute('aria-haspopup', 'menu')

    await user.click(gatilho)
    const itens = screen.getAllByRole('menuitem')
    expect(itens.map((i) => i.textContent)).toEqual([
      expect.stringContaining('Relatório em PDF'),
      expect.stringContaining('Planilha Excel'),
      expect.stringContaining('Transações em CSV'),
    ])
    expect(itens[0]).toHaveFocus()

    await user.keyboard('{ArrowDown}')
    expect(itens[1]).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(itens[2]).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(gatilho).toHaveFocus()
  })

  it('as setas do teclado abrem o menu a partir do botão fechado', async () => {
    const user = userEvent.setup()
    renderMenu()
    screen.getByRole('button', { name: /exportar/i }).focus()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getAllByRole('menuitem')[0]).toHaveFocus()
  })

  it('enquanto exporta, o botão fica ocupado e não aceita outra exportação', async () => {
    let liberar
    listarTransacoesExportacao.mockReturnValue(new Promise((resolve) => (liberar = resolve)))
    const user = userEvent.setup()
    renderMenu()
    await escolher(user, /transações em csv/i)

    const gatilho = await screen.findByRole('button', { name: /exportando/i })
    expect(gatilho).toBeDisabled()
    expect(listarTransacoesExportacao).toHaveBeenCalledTimes(1)

    liberar({ total: 1, transacoes: [TRANSACAO] })
    await waitFor(() => expect(baixarArquivo).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('button', { name: /exportar/i })).toBeEnabled()
  })

  it('fica desabilitado sem dados do relatório', () => {
    renderMenu({ disabled: true })
    expect(screen.getByRole('button', { name: /exportar/i })).toBeDisabled()
  })

  it('exporta o CSV das transações do período', async () => {
    const user = userEvent.setup()
    renderMenu()
    await escolher(user, /transações em csv/i)

    await waitFor(() => expect(baixarArquivo).toHaveBeenCalled())
    expect(listarTransacoesExportacao).toHaveBeenCalledWith(
      { periodo: 'mes', mes: '2026-12' },
      { signal: expect.any(AbortSignal) }
    )
    const [blob, nome] = baixarArquivo.mock.calls[0]
    expect(nome).toBe('pulso-transacoes-2026-12.csv')
    expect(await blob.text()).toContain('05/12/2026;Mercado;Despesa;;Dinheiro;5,00;')
    expect(toast.success).toHaveBeenCalledWith('pulso-transacoes-2026-12.csv', 'Relatório exportado')
  })

  it('CSV de período vazio avisa e não baixa nada', async () => {
    listarTransacoesExportacao.mockResolvedValue({ total: 0, transacoes: [] })
    const user = userEvent.setup()
    renderMenu()
    await escolher(user, /transações em csv/i)

    await waitFor(() => expect(toast.info).toHaveBeenCalledWith('Nada para exportar neste período'))
    expect(baixarArquivo).not.toHaveBeenCalled()
  })

  it('exporta a planilha Excel com o intervalo no nome', async () => {
    const user = userEvent.setup()
    renderMenu({ filtro: { periodo: '6m', mes: '2026-12', ano: '2026' } })
    await escolher(user, /planilha excel/i)

    await waitFor(() => expect(baixarArquivo.mock.calls.length + toast.error.mock.calls.length).toBe(1), {
      timeout: 15000,
    })
    expect(toast.error).not.toHaveBeenCalled()
    const [blob, nome] = baixarArquivo.mock.calls[0]
    expect(nome).toBe('pulso-relatorio-2026-07_a_2026-12.xlsx')
    expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    expect(blob.size).toBeGreaterThan(1000)
  }, 20000)

  it('exporta o PDF com o nome do usuário', async () => {
    const user = userEvent.setup()
    renderMenu()
    await escolher(user, /relatório em pdf/i)

    await waitFor(() => expect(baixarArquivo).toHaveBeenCalled())
    expect(pdf.mock.calls[0][0].props).toMatchObject({ resumo: RESUMO, usuario: 'Matheus Felipe', logo: null })
    expect(baixarArquivo.mock.calls[0][1]).toBe('pulso-relatorio-2026-12.pdf')
    expect(listarTransacoesExportacao).not.toHaveBeenCalled()
  })

  it('mostra a mensagem da API quando o período é grande demais', async () => {
    listarTransacoesExportacao.mockRejectedValue({
      response: { status: 422, data: { message: 'Período grande demais para exportar. Escolha um intervalo menor.' } },
    })
    const user = userEvent.setup()
    renderMenu()
    await escolher(user, /transações em csv/i)

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Período grande demais para exportar. Escolha um intervalo menor.',
        'Falha na exportação'
      )
    )
    expect(baixarArquivo).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /exportar/i })).toBeEnabled()
  })

  it('sair da tela no meio da exportação cancela a busca sem baixar nem avisar', async () => {
    let liberar
    listarTransacoesExportacao.mockReturnValue(new Promise((resolve) => (liberar = resolve)))
    const user = userEvent.setup()
    const { unmount } = renderMenu()
    await escolher(user, /transações em csv/i)
    await screen.findByRole('button', { name: /exportando/i })

    const { signal } = listarTransacoesExportacao.mock.calls[0][1]
    unmount()
    expect(signal.aborted).toBe(true)

    liberar({ total: 1, transacoes: [TRANSACAO] })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(baixarArquivo).not.toHaveBeenCalled()
    expect(toast.success).not.toHaveBeenCalled()
    expect(toast.error).not.toHaveBeenCalled()
  })
})

describe('carregamento sob demanda das bibliotecas de exportação', () => {
  const fonte = (caminho) => readFileSync(resolve(cwd(), caminho), 'utf8')
  const IMPORT_ESTATICO = /^import[^;]*from\s+['"](exceljs|jszip|@react-pdf\/renderer)['"]/m

  it('a página e o menu não importam ExcelJS, JSZip nem react-pdf de forma estática', () => {
    for (const arquivo of ['src/pages/ReportsPage.jsx', 'src/components/features/reports/ReportExportMenu.jsx']) {
      expect(fonte(arquivo)).not.toMatch(IMPORT_ESTATICO)
    }
    const menu = fonte('src/components/features/reports/ReportExportMenu.jsx')
    expect(menu).toContain("import('exceljs')")
    expect(menu).toContain("import('@react-pdf/renderer')")
  })
})
