import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import * as metaService from '@/services/metaService.js'
import GoalsPage from '@/pages/GoalsPage.jsx'

vi.mock('@/services/metaService.js', () => ({
  obterResumo: vi.fn().mockResolvedValue({
    totalEmMetas: '0.00',
    totalAcumulado: '0.00',
    progressoMedio: '0.0',
    metasAtivas: 0,
    sugestaoMensal: '0.00',
    categorias: {
      curtoPrazo: { quantidade: 0, total: 0 },
      longoPrazo: { quantidade: 0, total: 0 },
      concluidas: { quantidade: 0, total: 0 },
      pausadas: { quantidade: 0, total: 0 },
    },
    contadores: { todas: 0, ativas: 0, pausadas: 0, concluidas: 0 },
    atividadeRecente: [],
  }),
  pausarMeta: vi.fn(),
  registrarAporte: vi.fn(),
  buscarMetas: vi.fn().mockResolvedValue({ metas: [], total: 0, paginas: 1, pagina: 1 }),
}))

const toast = { success: vi.fn(), error: vi.fn() }
vi.mock('@/design-system/components/feedback/Toast/useToast.js', () => ({ useToast: () => toast }))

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

const meta = {
  id: 'm1',
  nome: 'Notebook',
  status: 'ATIVA',
  valorAlvo: '1000.00',
  valorAtual: '250.00',
  prazo: '2031-01-10T15:00:00.000Z',
  mesesRestantes: 40,
  aportes: [],
}

const comMetas = () => {
  metaService.obterResumo.mockResolvedValue({
    totalEmMetas: '1000.00',
    totalAcumulado: '250.00',
    sugestaoMensal: '20.00',
    categorias: { curtoPrazo: { quantidade: 1, total: 1000 } },
    contadores: { todas: 1, ativas: 1, pausadas: 0, concluidas: 0 },
    atividadeRecente: [],
  })
  metaService.buscarMetas.mockResolvedValue({ metas: [meta], total: 1, paginas: 1, pagina: 1 })
}

describe('GoalsPage', () => {
  it('sem metas, convida a criar a primeira', async () => {
    render(<GoalsPage />)
    expect(await screen.findByRole('heading', { level: 1, name: 'Metas' })).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Criar meta' }))
    expect(screen.getByRole('dialog', { name: 'Nova meta' })).toBeInTheDocument()
  })

  it('filtra por estado, nome e prazo', async () => {
    comMetas()
    render(<GoalsPage />)
    expect(await screen.findByText('Data início → Data fim')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Guardando 1' }))
    await waitFor(() =>
      expect(metaService.buscarMetas).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'ATIVA', limite: 10 }),
        expect.anything()
      )
    )
    await userEvent.type(screen.getByLabelText('Buscar meta'), 'note')
    await waitFor(() =>
      expect(metaService.buscarMetas).toHaveBeenLastCalledWith(
        expect.objectContaining({ busca: 'note' }),
        expect.anything()
      )
    )
  })

  it('pausa, guarda e avisa quando a meta é realizada', async () => {
    comMetas()
    metaService.pausarMeta.mockResolvedValue({})
    metaService.registrarAporte.mockResolvedValue({ meta: { status: 'CONCLUIDA' } })
    render(<GoalsPage />)
    await userEvent.click(await screen.findByRole('button', { name: 'Pausar Notebook' }))
    expect(metaService.pausarMeta).toHaveBeenCalledWith('m1')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar em Notebook' }))
    await userEvent.click(screen.getByRole('button', { name: /Completar/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Guardar R\$/ }))
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Você chegou lá! Meta realizada'))
  })

  it('falha na busca aparece como erro, não como lista vazia', async () => {
    comMetas()
    metaService.buscarMetas.mockRejectedValue(new Error('rede'))
    render(<GoalsPage />)
    expect(await screen.findByText('Não consegui abrir suas metas')).toBeInTheDocument()
  })

  it('página que deixou de existir volta para a última', async () => {
    comMetas()
    metaService.buscarMetas.mockImplementation(async ({ pagina = 1 }) =>
      pagina > 1
        ? { metas: [], total: 1, paginas: 1, pagina }
        : { metas: [meta], total: 11, paginas: 2, pagina: 1 }
    )
    render(<GoalsPage />)
    await userEvent.click(await screen.findByRole('button', { name: /2/ }))
    await waitFor(() => expect(screen.queryByText('O que você quer conquistar?')).toBeNull())
    expect(await screen.findByRole('heading', { name: 'Notebook' })).toBeInTheDocument()
  })
})
