import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AchievementsPage from '@/pages/AchievementsPage.jsx'
import * as gamificationService from '@/services/gamificationService.js'
import { calendarioDeAtividade } from '@/utils/gamification/achievementsView.js'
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

// tela inteira com 12 blocos: sob a suíte completa em paralelo passa dos 5 s padrão
describe('AchievementsPage', { timeout: 20000 }, () => {
  it('mostra todos os blocos com os dados da API', async () => {
    renderizar()

    expect(await screen.findByRole('heading', { name: 'Gamificação', level: 1 })).toBeInTheDocument()
    expect(await screen.findByText('Bronze II')).toBeInTheDocument()
    expect(screen.getByText('dias consecutivos')).toBeInTheDocument()
    expect(screen.getByText('Maior: 9 dias')).toBeInTheDocument()
    expect(screen.getByText('Faltam 80 XP para Bronze I')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Desafio de Dezembro' })).toBeInTheDocument()
    expect(screen.getByText('Use o Pulso em 15 dias')).toBeInTheDocument()
    expect(screen.getByText('Separe 50% para necessidades.')).toBeInTheDocument()
    expect(screen.getByText('7 perguntas · até +70 XP')).toBeInTheDocument()
    expect(screen.getByText('Total da semana: +25 XP')).toBeInTheDocument()
    expect(screen.getByText('Acerto no quiz')).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Gamificação ativa' })).toBeChecked()
  })

  it('mostra as estatísticas do nível, "Quase lá", o calendário e o ranking', async () => {
    renderizar()
    const nivel = await screen.findByRole('region', { name: 'Nível financeiro' })
    await waitFor(() => expect(within(nivel).getByText('+25')).toBeInTheDocument())
    expect(within(nivel).getByText('50%')).toBeInTheDocument()
    expect(within(nivel).getByText('9 dias')).toBeInTheDocument()
    expect(within(nivel).getByText('40%')).toBeInTheDocument()

    const quase = screen.getByRole('region', { name: 'Quase lá' })
    expect(await within(quase).findByText('Semana firme')).toBeInTheDocument()
    expect(within(quase).getByText(/3 de 7 · faltam 4/)).toBeInTheDocument()

    const calendario = calendarioDeAtividade(RESUMO.atividade, undefined, RESUMO.streak)
    expect(
      screen.getByRole('img', { name: `${calendario.ativos} de ${calendario.dias} dias com atividade` })
    ).toBeInTheDocument()

    const ranking = await screen.findByRole('list', { name: 'Ranking da semana' })
    expect(within(ranking).getAllByRole('listitem')).toHaveLength(3)
    expect(within(ranking).getByText('você')).toBeInTheDocument()
    expect(gamificationService.obterRanking).toHaveBeenCalledWith({ periodo: 'semana' }, expect.anything())
  })

  it('fora do topo, o ranking mostra a sua posição separada', async () => {
    gamificationService.obterRanking.mockResolvedValue({
      ...RANKING,
      topo: RANKING.topo.map((l) => ({ ...l, voce: false })),
      voce: { ...RANKING.voce, posicao: 57, xp: 15, noTopo: false },
    })
    renderizar()
    const sua = await screen.findByRole('list', { name: 'Sua posição' })
    expect(sua).toHaveTextContent('57º')
    expect(sua).toHaveTextContent('Você')
    expect(sua).toHaveTextContent('15 XP')
  })

  it('o ranking troca para o geral', async () => {
    const user = userEvent.setup()
    renderizar()
    await screen.findByRole('list', { name: 'Ranking da semana' })
    gamificationService.obterRanking.mockResolvedValue({ ...RANKING, periodo: 'geral' })

    await user.click(screen.getByRole('radio', { name: 'Geral' }))
    expect(screen.getByRole('radio', { name: 'Geral' })).toBeChecked()
    expect(await screen.findByRole('list', { name: 'Ranking geral' })).toBeInTheDocument()
    expect(gamificationService.obterRanking).toHaveBeenLastCalledWith({ periodo: 'geral' }, expect.anything())
  })

  it('a vitrine tem duas faixas e as cópias do loop ficam escondidas dos leitores de tela', async () => {
    renderizar()
    const desbloqueadas = await screen.findByRole('list', { name: 'Conquistas desbloqueadas' })
    const proximas = screen.getByRole('list', { name: 'Próximas conquistas' })

    expect(within(desbloqueadas).getAllByRole('button')).toHaveLength(2)
    expect(within(proximas).getAllByRole('button')).toHaveLength(2)
    // o que não é botão acessível é cópia decorativa: escondida do leitor de tela e fora do Tab
    const copias = desbloqueadas.querySelectorAll('li[aria-hidden="true"]')
    expect(copias.length).toBeGreaterThan(0)
    copias.forEach((li) => expect(li.querySelector('button')).toHaveAttribute('tabindex', '-1'))
  })

  it('não tem botão de pausa; rolar a faixa na horizontal ou tocar nela passa o controle ao usuário', async () => {
    renderizar()
    const lista = await screen.findByRole('list', { name: 'Conquistas desbloqueadas' })
    const faixa = lista.closest('.ach-faixa')
    expect(screen.queryByRole('button', { name: /pausar|retomar/i })).not.toBeInTheDocument()
    expect(faixa).not.toHaveAttribute('data-manual')

    fireEvent.wheel(faixa, { deltaY: 40 })
    expect(faixa).not.toHaveAttribute('data-manual')

    fireEvent.wheel(faixa, { deltaX: 40 })
    expect(faixa).toHaveAttribute('data-manual', 'true')

    const outra = screen.getByRole('list', { name: 'Próximas conquistas' }).closest('.ach-faixa')
    fireEvent.touchStart(outra)
    expect(outra).toHaveAttribute('data-manual', 'true')
  })

  it('"Ver todas" abre o painel, filtra por categoria e abre o detalhe de uma conquista', async () => {
    const user = userEvent.setup()
    renderizar()
    await screen.findByText('Bronze II')

    await user.click(screen.getAllByRole('button', { name: 'Ver todas' })[0])
    const painel = await screen.findByRole('dialog')
    expect(within(painel).getByText('2 de 4 desbloqueadas')).toBeInTheDocument()
    expect(within(painel).getByRole('region', { name: 'Metas' })).toBeInTheDocument()
    expect(within(painel).getByRole('heading', { name: /^Metas/ })).toHaveTextContent('Metas 1/2')

    // await user.selectOptions(within(painel).getByLabelText('Categoria'), 'METAS')
    await user.click(within(painel).getByRole('button', { name: /^Categoria/ }))
    await user.click(screen.getByRole('option', { name: /^Metas/ }))
    expect(within(painel).getByText(/^2 conquistas/)).toBeInTheDocument()
    expect(within(painel).queryByText('Semana firme')).not.toBeInTheDocument()

    await user.click(within(painel).getByRole('button', { name: /Meta batida/ }))
    expect(within(painel).getByRole('heading', { name: 'Meta batida' })).toBeInTheDocument()
    expect(within(painel).getByText('+80 XP')).toBeInTheDocument()
    expect(within(painel).getByText('Bloqueada')).toBeInTheDocument()

    await user.click(within(painel).getByRole('button', { name: /Voltar à lista/ }))
    expect(within(painel).getByText(/^2 conquistas/)).toBeInTheDocument()
  })

  it('clicar em um mini badge do resumo abre direto o detalhe da conquista', async () => {
    const user = userEvent.setup()
    renderizar()
    await screen.findByText('Bronze II')

    await user.click(screen.getByRole('button', { name: 'Semana firme, bloqueada' }))
    const painel = await screen.findByRole('dialog')
    expect(within(painel).getByRole('heading', { name: 'Semana firme' })).toBeInTheDocument()
    expect(within(painel).getByText('Mantenha 7 dias de sequência.')).toBeInTheDocument()
  })

  it('a busca do painel ignora acentos e mostra o vazio quando nada bate', async () => {
    const user = userEvent.setup()
    renderizar()
    await screen.findByText('Bronze II')
    await user.click(screen.getAllByRole('button', { name: 'Ver todas' })[0])
    const painel = await screen.findByRole('dialog')

    await user.type(within(painel).getByRole('searchbox'), 'sequencia')
    expect(within(painel).getByText(/^1 conquista\b/)).toBeInTheDocument()

    await user.clear(within(painel).getByRole('searchbox'))
    await user.type(within(painel).getByRole('searchbox'), 'zzzz')
    expect(within(painel).getByText('Nenhuma conquista encontrada com esses filtros.')).toBeInTheDocument()
    await user.click(within(painel).getByRole('button', { name: 'Limpar filtros' }))
    expect(within(painel).getByText(/^4 conquistas/)).toBeInTheDocument()
  })

  it('o quiz do dia abre o modal e a tela recarrega em silêncio ao fechar', async () => {
    const user = userEvent.setup()
    renderizar()
    await user.click(await screen.findByRole('button', { name: 'Responder quiz' }))
    expect(screen.getByRole('dialog', { name: 'Quiz simulado' })).toBeInTheDocument()

    gamificationService.obterResumo.mockResolvedValue({
      ...RESUMO,
      quizHoje: { status: 'CONCLUIDO', total: 7, respondidas: 7, acertos: 6, xpGanho: 65, xpMaximo: 70 },
    })
    await user.click(screen.getByRole('button', { name: 'Fechar quiz' }))

    expect(await screen.findByText('6 de 7 acertos')).toBeInTheDocument()
    expect(gamificationService.obterResumo).toHaveBeenCalledTimes(2)
  })

  it('desligar pede confirmação e leva ao convite para reativar', async () => {
    const user = userEvent.setup()
    renderizar()
    await user.click(await screen.findByRole('switch', { name: 'Gamificação ativa' }))

    expect(screen.getByText('Seu progresso fica guardado; o streak recomeça quando você voltar.')).toBeInTheDocument()
    expect(gamificationService.atualizarPreferencias).not.toHaveBeenCalled()

    gamificationService.obterResumo.mockResolvedValue({ ativa: false })
    gamificationService.atualizarPreferencias.mockResolvedValue({ ativa: false })
    await user.click(screen.getByRole('button', { name: 'Desligar' }))

    expect(gamificationService.atualizarPreferencias).toHaveBeenCalledWith({ ativa: false })
    expect(await screen.findByRole('heading', { name: 'A gamificação está desligada' })).toBeInTheDocument()
    expect(screen.queryByText('Bronze II')).not.toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Gamificação ativa' })).not.toBeChecked()
  })

  it('"Manter ativa" cancela sem chamar a API', async () => {
    const user = userEvent.setup()
    renderizar()
    await user.click(await screen.findByRole('switch', { name: 'Gamificação ativa' }))
    await user.click(screen.getByRole('button', { name: 'Manter ativa' }))

    expect(gamificationService.atualizarPreferencias).not.toHaveBeenCalled()
    expect(screen.getByRole('switch', { name: 'Gamificação ativa' })).toBeChecked()
  })

  it('com o módulo desligado mostra o convite e "Ativar gamificação" religa e recarrega', async () => {
    const user = userEvent.setup()
    gamificationService.obterResumo.mockResolvedValueOnce({ ativa: false })
    renderizar()

    expect(await screen.findByRole('heading', { name: 'A gamificação está desligada' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ativar gamificação' }))

    expect(gamificationService.atualizarPreferencias).toHaveBeenCalledWith({ ativa: true })
    expect(await screen.findByText('Bronze II')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'A gamificação está desligada' })).not.toBeInTheDocument()
  })

  it('mostra o erro ao alterar o módulo e mantém o estado anterior', async () => {
    const user = userEvent.setup()
    gamificationService.atualizarPreferencias.mockRejectedValue({
      response: { data: { message: 'Falhou ao salvar.' } },
    })
    renderizar()
    await user.click(await screen.findByRole('switch', { name: 'Gamificação ativa' }))
    await user.click(screen.getByRole('button', { name: 'Desligar' }))

    expect(await screen.findByText('Falhou ao salvar.')).toBeInTheDocument()
    expect(screen.getByText('Bronze II')).toBeInTheDocument()
  })

  it('um bloco que falha mostra "Tentar novamente" sem derrubar os outros', async () => {
    const user = userEvent.setup()
    gamificationService.obterHistoricoXp.mockRejectedValueOnce(new Error('rede'))
    renderizar()

    expect(await screen.findByText('Não foi possível carregar o histórico de XP.')).toBeInTheDocument()
    expect(screen.getByText('Bronze II')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Tentar novamente/ }))
    expect(await screen.findByText('Acerto no quiz')).toBeInTheDocument()
    expect(gamificationService.obterHistoricoXp).toHaveBeenCalledTimes(2)
  })

  it('falha do resumo mostra o erro nos blocos que dependem dele e permite tentar de novo', async () => {
    const user = userEvent.setup()
    gamificationService.obterResumo.mockRejectedValueOnce(new Error('rede'))
    renderizar()

    const erros = await screen.findAllByText('Não foi possível carregar seu progresso.')
    expect(erros.length).toBeGreaterThanOrEqual(5)
    await user.click(screen.getAllByRole('button', { name: /Tentar novamente/ })[0])
    await waitFor(() => expect(screen.getByText('Bronze II')).toBeInTheDocument())
  })

  it('sem XP na semana, mostra a sugestão do quiz', async () => {
    gamificationService.obterHistoricoXp.mockResolvedValue({ dias: 7, totalXp: 0, eventos: [] })
    renderizar()
    expect(await screen.findByText('Nenhum XP esta semana — que tal o quiz?')).toBeInTheDocument()
  })
})
