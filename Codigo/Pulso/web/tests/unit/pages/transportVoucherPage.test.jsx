import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import TransportVoucherPage from '@/pages/TransportVoucherPage.jsx'
import * as transportService from '@/services/transportService.js'

const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() }
let user
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))
vi.mock('@/store/hooks', () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: (seletor) => seletor({ auth: { user } }),
}))
vi.mock('@/services/transportService.js', () => ({
  obterSaldo: vi.fn(),
  listarUsos: vi.fn(),
  listarVendas: vi.fn(),
  registrarUso: vi.fn(),
  registrarVenda: vi.fn(),
  atualizarVtHabilitado: vi.fn(),
}))

const uso = (id) => ({ id, data: '2026-01-05T12:00:00', quantidade: 2, valorTotal: 10, valorUnitario: 5 })
const abrir = () =>
  render(
    <MemoryRouter>
      <TransportVoucherPage />
    </MemoryRouter>
  )

describe('TransportVoucherPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    user = { modoUso: 'CLT', vtHabilitado: true }
    transportService.obterSaldo.mockResolvedValue({ valorPadraoPassagem: 5, saldoRestante: 50, passagensUsadas: 2 })
    transportService.listarUsos.mockResolvedValue({ usos: [uso('a')], paginacao: { paginaAtual: 1, totalPaginas: 1 } })
    transportService.listarVendas.mockResolvedValue({ vendas: [], paginacao: { paginaAtual: 1, totalPaginas: 1 } })
  })

  it('mostra quantas passagens ainda dá pra usar', async () => {
    abrir()
    const saldo = await screen.findByRole('region', { name: 'Seu saldo' })
    expect(await within(saldo).findByText('10 passagens')).toBeInTheDocument()
    expect(within(saldo).getByText('2 passagens usadas')).toBeInTheDocument()
  })

  it('saldo negativo fala que passou, sem dizer que sobrou zero', async () => {
    transportService.obterSaldo.mockResolvedValue({ valorPadraoPassagem: 5, saldoRestante: -12, passagensUsadas: 9 })
    abrir()
    expect(await screen.findByText('Passou da recarga')).toBeInTheDocument()
  })

  it('pergunta antes de ligar o vale e não busca nada', async () => {
    user = { modoUso: 'PJ', vtHabilitado: null }
    transportService.atualizarVtHabilitado.mockResolvedValue({ vtHabilitado: true })
    abrir()
    expect(transportService.obterSaldo).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Sim, recebo' }))
    await waitFor(() => expect(transportService.atualizarVtHabilitado).toHaveBeenCalledWith(true))
  })

  it('falha ao carregar aparece como erro', async () => {
    transportService.obterSaldo.mockRejectedValue(new Error('rede'))
    abrir()
    expect(await screen.findByRole('button', { name: /Tentar/ })).toBeInTheDocument()
  })

  it('falha ao carregar não mostra saldo zerado nem deixa vender', async () => {
    transportService.obterSaldo.mockRejectedValue(new Error('rede'))
    abrir()
    expect(await screen.findByText('Não consegui abrir seu vale')).toBeInTheDocument()
    expect(screen.queryByText(/R\$\s*0,00/)).toBeNull()
    expect(screen.getByRole('button', { name: 'Vendi passagem' })).toBeDisabled()
  })

  describe('semana que começou no mês passado', () => {
    beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-01T12:00:00') }))
    afterEach(() => vi.useRealTimers())

    it('mostra os usos dos dois meses', async () => {
      transportService.listarUsos.mockImplementation(async (mes) => ({
        usos: mes === '2026-12' ? [{ ...uso('d'), data: '2026-12-30T12:00:00' }] : [],
        paginacao: { paginaAtual: 1, totalPaginas: 1 },
      }))
      abrir()
      expect(await screen.findByRole('button', { name: /30 de dezembro, 2 passagens/ })).toBeInTheDocument()
    })
  })

  it('escolher o mesmo mês não apaga a tela', async () => {
    abrir()
    await screen.findByText('10 passagens')
    const [nome] = new Date().toLocaleDateString('pt-BR', { month: 'long' }).split(' ')
    await userEvent.click(screen.getByRole('button', { name: new RegExp(`${nome} 20`, 'i') }))
    const mes = await screen.findAllByRole('button', { name: new RegExp(`^${nome.slice(0, 3)}`, 'i') })
    await userEvent.click(mes.at(-1))
    expect(screen.getByText('10 passagens')).toBeInTheDocument()
  })
})
