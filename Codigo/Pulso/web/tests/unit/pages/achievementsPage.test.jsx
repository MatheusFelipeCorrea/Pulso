import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AchievementsPage from '@/pages/AchievementsPage.jsx'
import * as gamificationService from '@/services/gamificationService.js'
import { CATALOGO, HISTORICO, RANKING, RESUMO } from '../../mocks/gamificationFixtures.js'

// PULSO-TASK-267: tela /achievements (PULSO-FEAT-107), com a API mockada.
vi.mock('@/services/gamificationService.js', () => ({
  obterResumo: vi.fn(),
  obterHistoricoXp: vi.fn(),
  listarConquistas: vi.fn(),
  atualizarPreferencias: vi.fn(),
  obterQuizDeHoje: vi.fn(),
  obterRanking: vi.fn(),
  responderQuiz: vi.fn(),
}))
vi.mock('@/components/features/gamification/DailyQuiz/DailyQuizModal.jsx', () => ({
  DailyQuizModal: ({ isOpen, onClose }) =>
    isOpen ? (
      <div role="dialog" aria-label="Quiz simulado">
        <button type="button" onClick={onClose}>
          Fechar quiz
        </button>
      </div>
    ) : null,
}))

const CATALOGO_API = { ativa: true, total: 4, desbloqueadas: 2, categorias: [], conquistas: CATALOGO }

const renderizar = () =>
  render(
    <MemoryRouter>
      <AchievementsPage />
    </MemoryRouter>
  )

beforeEach(() => {
  vi.resetAllMocks()
  gamificationService.obterResumo.mockResolvedValue(RESUMO)
  gamificationService.obterHistoricoXp.mockResolvedValue(HISTORICO)
  gamificationService.listarConquistas.mockResolvedValue(CATALOGO_API)
  gamificationService.atualizarPreferencias.mockResolvedValue({ ativa: true })
  gamificationService.obterRanking.mockResolvedValue(RANKING)
})

const abrirAba = async (nome) => {
  const partes = await screen.findByRole('group', { name: 'Partes do jogo' })
  await userEvent.click(within(partes).getByRole('button', { name: nome }))
}

describe('AchievementsPage', { timeout: 20000 }, () => {
  it('hoje: elo, quiz, desafio, dica, sequência e XP com os dados da API', async () => {
    renderizar()
    expect(await screen.findByRole('region', { name: 'Seu elo' })).toHaveTextContent('Bronze II')
    for (const nome of ['Quiz do dia', 'Desafio do mês', 'Dica do dia', 'Sua sequência']) {
      expect(screen.getByRole('region', { name: nome })).toBeInTheDocument()
    }
    expect(await screen.findByText('Na semana, 25 XP')).toBeInTheDocument()
  })

  it('a aba fica no endereço e o elo continua em cima', async () => {
    render(
      <MemoryRouter initialEntries={['/achievements?parte=conquistas']}>
        <AchievementsPage />
      </MemoryRouter>
    )
    expect(await screen.findByRole('heading', { name: 'Conquistas' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Seu elo' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Quiz do dia' })).not.toBeInTheDocument()
  })

  it('ranking troca de período e mostra seu lugar quando você tá fora do topo', async () => {
    gamificationService.obterRanking.mockResolvedValue({
      ...RANKING,
      topo: RANKING.topo.map((l) => ({ ...l, voce: false })),
      voce: { posicao: 42, xp: 12, elo: RESUMO.xp.elo, noTopo: false },
    })
    renderizar()
    await abrirAba('Ranking')
    expect(await screen.findByRole('list', { name: 'Ranking da semana' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Seu lugar' })).toHaveTextContent('42º')
    await userEvent.click(screen.getByRole('radio', { name: 'Geral' }))
    expect(await screen.findByRole('list', { name: 'Ranking geral' })).toBeInTheDocument()
    expect(gamificationService.obterRanking).toHaveBeenLastCalledWith({ periodo: 'geral' }, expect.anything())
  })

  it('o quiz abre a janela e a tela se atualiza ao fechar', async () => {
    renderizar()
    await userEvent.click(await screen.findByRole('button', { name: 'Começar' }))
    gamificationService.obterResumo.mockResolvedValue({
      ...RESUMO,
      quizHoje: { status: 'CONCLUIDO', total: 7, respondidas: 7, acertos: 6, xpGanho: 60 },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Fechar quiz' }))
    expect(await screen.findByText('6 de 7 certas')).toBeInTheDocument()
  })

  it('desligado vira convite, e ligar traz tudo de volta', async () => {
    gamificationService.obterResumo.mockResolvedValueOnce({ ativa: false })
    renderizar()
    expect(await screen.findByText('O jogo tá desligado')).toBeInTheDocument()
    gamificationService.atualizarPreferencias.mockRejectedValueOnce({
      response: { data: { message: 'Falhou ao salvar.' } },
    })
    await userEvent.click(screen.getByRole('button', { name: 'Ligar o jogo' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Falhou ao salvar.')
    await userEvent.click(screen.getByRole('button', { name: 'Ligar o jogo' }))
    expect(gamificationService.atualizarPreferencias).toHaveBeenLastCalledWith({ ativa: true })
    expect(await screen.findByRole('region', { name: 'Seu elo' })).toBeInTheDocument()
  })

  it('uma parte que falha não derruba as outras e tenta de novo', async () => {
    gamificationService.obterHistoricoXp.mockRejectedValueOnce(new Error('x'))
    renderizar()
    expect(await screen.findByText('Não consegui abrir seu XP.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Seu elo' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByText('Na semana, 25 XP')).toBeInTheDocument()
  })
})
