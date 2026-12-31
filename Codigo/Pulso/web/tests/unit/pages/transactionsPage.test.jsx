import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TransactionsPage from '@/pages/TransactionsPage.jsx'
import { agruparPorSemana } from '@/components/features/transactions/TransactionList.jsx'
import { explicarResumo } from '@/components/features/transactions/TransactionDestaque.jsx'
import * as service from '@/services/transactionService.js'
import { obterDashboard } from '@/services/dashboardService.js'

vi.mock('@/services/transactionService.js', () => ({
  buscarTransacoes: vi.fn(),
  obterResumo: vi.fn(),
  criarTransacao: vi.fn(),
  atualizarTransacao: vi.fn(),
  excluirTransacao: vi.fn(),
  sugerirCategoria: vi.fn().mockResolvedValue({ categoriaId: null }),
}))
vi.mock('@/services/dashboardService.js', () => ({ obterDashboard: vi.fn() }))
vi.mock('@/services/tagService.js', () => ({ criarTag: vi.fn() }))
const { toast, opcoes, reload } = vi.hoisted(() => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() },
  reload: vi.fn(),
  opcoes: {
    categorias: [
      { id: 'c1', nome: 'Lazer', tipo: 'DESPESA', cor: '#f00', icone: 'Tag' },
      { id: 'c2', nome: 'Alimentação', tipo: 'DESPESA', cor: '#0f0', icone: 'Tag' },
    ],
    tags: [],
    recursos: [{ value: 'TODOS', label: 'Todos' }, { value: 'DINHEIRO', label: 'Dinheiro' }, { value: 'VR', label: 'VR' }],
    formulario: { recursos: [{ value: 'DINHEIRO', label: 'Dinheiro' }, { value: 'VR', label: 'VR' }], frequencias: [], ateQuando: [] },
  },
}))
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))
vi.mock('@/hooks/useTransactionFilterOptions.js', () => ({
  useTransactionFilterOptions: () => ({ data: opcoes, reload }),
}))

const tx = (id, extra = {}) => ({
  id,
  tipo: 'DESPESA',
  valor: '10.00',
  data: new Date().toISOString(),
  descricao: `Compra ${id}`,
  recurso: 'DINHEIRO',
  categoria: opcoes.categorias[0],
  tags: [],
  ...extra,
})
const ultima = (fn) => fn.mock.calls.at(-1)[0]
const abrir = () =>
  render(
    <MemoryRouter>
      <TransactionsPage />
    </MemoryRouter>
  )

describe('Transações (PULSO-TASK-324)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} })
    service.buscarTransacoes.mockImplementation(({ pagina }) =>
      Promise.resolve({ transacoes: [tx(`p${pagina}`)], total: 2, paginas: 2, pagina })
    )
    service.obterResumo.mockResolvedValue({ modo: 'fluxo', saldo: '5.00', receitas: { total: '15', quantidade: 1 }, despesas: { total: '10', quantidade: 1 } })
    obterDashboard.mockResolvedValue({ receitasDespesas: { serie: [] }, recursos: [{ tipo: 'DINHEIRO', saldo: '99.00' }] })
  })

  it('cada filtro busca na hora, e tocar de novo tira', async () => {
    abrir()
    expect(await screen.findByText('Compra p1')).toBeInTheDocument()

    const lazer = screen.getByRole('button', { name: 'Lazer' })
    fireEvent.click(lazer)
    await waitFor(() => expect(ultima(service.buscarTransacoes).categoria).toBe('c1'))
    fireEvent.click(lazer)
    await waitFor(() => expect(ultima(service.buscarTransacoes).categoria).toBeNull())

    fireEvent.click(screen.getByRole('radio', { name: 'Entrou' }))
    await waitFor(() => expect(ultima(service.obterResumo).tipo).toBe('RECEITA'))
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await waitFor(() => expect(ultima(service.obterResumo).tipo).toBe('TODOS'))
  })

  it('"Ver mais" soma à lista em vez de trocar', async () => {
    abrir()
    await screen.findByText('Compra p1')
    fireEvent.click(screen.getByRole('button', { name: 'Ver mais' }))
    expect(await screen.findByText('Compra p2')).toBeInTheDocument()
    expect(screen.getByText('Compra p1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ver mais' })).not.toBeInTheDocument()
  })

  it('mostra o saldo do recurso vindo do mês', async () => {
    abrir()
    await waitFor(() => expect(screen.getByRole('button', { name: /^Dinheiro/ }).textContent).toMatch(/99,00/))
  })

  it('falha na busca mostra o erro com "tentar de novo", sem fingir lista vazia', async () => {
    service.buscarTransacoes.mockRejectedValueOnce(new Error('rede'))
    abrir()
    expect(await screen.findByText('Não consegui carregar as transações')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /tentar/i }))
    expect(await screen.findByText('Compra p1')).toBeInTheDocument()
  })

  it('tocar numa transação abre para editar, com excluir dentro', async () => {
    abrir()
    fireEvent.click(await screen.findByRole('button', { name: /Compra p1/ }))
    const janela = await screen.findByRole('dialog')
    expect(within(janela).getByText('Editar transação')).toBeInTheDocument()
    expect(within(janela).getByRole('button', { name: 'Excluir' })).toBeInTheDocument()
  })

  it('na janela, vale que não serve para a categoria fica desligado', async () => {
    abrir()
    await screen.findByText('Compra p1')
    fireEvent.click(screen.getByRole('button', { name: 'Nova transação' }))
    const janela = await screen.findByRole('dialog')
    expect(within(janela).getByRole('button', { name: /Vale-Refeição/ })).toBeEnabled()
    fireEvent.click(within(janela).getByRole('button', { name: 'Lazer' }))
    expect(within(janela).getByRole('button', { name: /Vale-Refeição/ })).toBeDisabled()
    fireEvent.click(within(janela).getByRole('button', { name: 'Alimentação' }))
    expect(within(janela).getByRole('button', { name: /Vale-Refeição/ })).toBeEnabled()
  })
})

describe('agruparPorSemana', () => {
  const hoje = new Date(2026, 11, 31, 12)
  const em = (dia, extra) => tx(dia, { data: `${dia}T12:00:00.000Z`, ...extra })

  it('separa em semanas de segunda a domingo e soma só o que saiu', () => {
    const s = agruparPorSemana(
      [em('2026-12-30'), em('2026-12-28', { tipo: 'RECEITA' }), em('2026-12-27'), em('2026-12-15'), em('2026-12-02')],
      hoje
    )
    expect(s.map((x) => x.nome)).toEqual(['Esta semana', 'Semana passada', '14 a 20 de dezembro', '30 de novembro a 6 de dezembro'])
    expect(s[0].dias).toHaveLength(2)
    expect(s[0].saiu).toBe(10)
  })
})

describe('explicarResumo', () => {
  it('diz de onde vem o número em cada modo', () => {
    expect(explicarResumo({ modo: 'fluxo' }).titulo).toBe('Resultado do período')
    expect(explicarResumo({ modo: 'carteira', saldoInicialPeriodo: '-50' }).apoio).toMatch(/50,00 no negativo/)
    const vale = explicarResumo({ modo: 'beneficio', recursoCarteira: 'VR', receitas: { quantidade: 1 }, despesas: { quantidade: 2 } })
    expect(vale.titulo).toBe('Saldo acumulado em Vale-Refeição')
    expect(vale.entrou).toBe('1 recarga')
    expect(vale.saiu).toBe('2 compras')
  })
})
