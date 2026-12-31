import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Conquistas } from '@/components/features/gamification/Conquistas.jsx'
import { EloHeroi } from '@/components/features/gamification/EloHeroi.jsx'
import { GamificationToggle } from '@/components/features/gamification/GamificationToggle.jsx'
import { Desafio, Dica, QuizDoDia, Sequencia } from '@/components/features/gamification/Hoje.jsx'
import { XpHistory } from '@/components/features/gamification/XpHistory.jsx'
import { calendarioDeAtividade, xpPorDia } from '@/utils/gamification/achievementsView.js'
import { CATALOGO, HISTORICO, RESUMO } from '../../mocks/gamificationFixtures.js'

// PULSO-TASK-264/265/266/267 e PULSO-TASK-340: partes da tela de gamificação, estado a estado.
beforeEach(() => localStorage.clear())

describe('EloHeroi', () => {
  it('diz quanto falta, marca o elo atual e mede o caminho', () => {
    render(<EloHeroi xp={RESUMO.xp} />)
    expect(screen.getByRole('heading', { name: 'Bronze II' })).toBeInTheDocument()
    expect(screen.getByText('Faltam 80 XP pra Bronze I')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '20')
    const escada = within(screen.getByRole('list', { name: 'Todos os elos' })).getAllByRole('listitem')
    expect(escada).toHaveLength(6)
    expect(escada[0]).toHaveAttribute('aria-current', 'step')
  })

  it('no topo não promete o próximo', () => {
    render(
      <EloHeroi xp={{ total: 9000, elo: { tier: 'LENDARIO', divisao: 'I', rotulo: 'Lendário', proximo: null } }} />
    )
    expect(screen.getByText('Você chegou no topo!')).toBeInTheDocument()
  })

  it('comemora a subida desde a última visita, uma vez, e deixa rever', async () => {
    localStorage.setItem(
      'pulso:gamificacao:ultimo-elo',
      JSON.stringify({ tier: 'BRONZE', divisao: 'III', rotulo: 'Bronze III' })
    )
    render(<EloHeroi xp={RESUMO.xp} />)
    const promo = screen.getByRole('dialog', { name: 'Promoção de elo' })
    await userEvent.click(within(promo).getByRole('button', { name: 'Continuar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver a subida de novo' }))
    expect(screen.getByRole('dialog', { name: 'Promoção de elo' })).toBeInTheDocument()
  })

  it('primeira visita não comemora sozinha', () => {
    render(<EloHeroi xp={RESUMO.xp} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('Sequencia', () => {
  it('mostra dias, recorde e o aviso só quando tá em risco', () => {
    const { rerender } = render(<Sequencia streak={RESUMO.streak} atividade={{ dias: 35, ativos: [] }} />)
    expect(screen.getByText('5 dias')).toBeInTheDocument()
    expect(screen.getByText(/recorde é 9 dias/)).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    rerender(<Sequencia streak={{ atual: 1, recorde: 4, ativoHoje: false, emRisco: true }} />)
    expect(screen.getByText('1 dia')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('não perder a sequência')
    rerender(<Sequencia streak={{ atual: 0, recorde: 4 }} />)
    expect(screen.getByText('Começa hoje')).toBeInTheDocument()
  })

  it('o calendário acende os dias da sequência mesmo sem registro', () => {
    const { semanas, ativos } = calendarioDeAtividade({ dias: 14, ativos: ['2026-12-10'] }, '2026-12-24', {
      atual: 3,
      ativoHoje: true,
    })
    expect(ativos).toBe(3)
    expect(semanas.every((s) => s.length === 7)).toBe(true)
    expect(
      semanas
        .flat()
        .filter((d) => d?.ativo)
        .map((d) => d.dia)
    ).toEqual(['2026-12-22', '2026-12-23', '2026-12-24'])
  })
})

describe('Desafio', () => {
  it('sem desafio explica; em andamento mostra progresso, XP e prazo', () => {
    const { rerender } = render(<Desafio desafio={null} />)
    expect(screen.getByText(/monto um desafio/)).toBeInTheDocument()
    rerender(<Desafio desafio={RESUMO.desafio} />)
    expect(screen.getByRole('heading')).toHaveTextContent('Desafio de dezembro')
    expect(screen.getByRole('progressbar', { name: '6 de 15 dias' })).toHaveAttribute('aria-valuenow', '40')
    expect(screen.getByText('7 dias restantes')).toBeInTheDocument()
    expect(screen.getByText(/Fácil, vale 100 XP/)).toBeInTheDocument()
  })

  it('concluído e perdido falam o que aconteceu', () => {
    const { rerender } = render(<Desafio desafio={{ ...RESUMO.desafio, status: 'CONCLUIDO', progresso: 100 }} />)
    expect(screen.getByText('Você conseguiu!')).toBeInTheDocument()
    rerender(
      <Desafio
        desafio={{
          ...RESUMO.desafio,
          unidade: 'BRL',
          atual: 340,
          alvo: 300,
          progresso: 113,
          situacao: 'PERDIDO',
          status: 'ATIVO',
        }}
      />
    )
    expect(screen.getByText(/Passou do limite deste mês/)).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  })
})

describe('QuizDoDia', () => {
  it.each([
    [{ status: 'PENDENTE', total: 7, respondidas: 0, xpMaximo: 70 }, /até 70 XP/, 'Começar'],
    [{ status: 'EM_ANDAMENTO', total: 7, respondidas: 6 }, /Falta uma pergunta/, 'Continuar'],
    [{ status: 'CONCLUIDO', total: 7, respondidas: 7, acertos: 5, xpGanho: 45 }, /ganhou 45 XP/, 'Ver respostas'],
  ])('estado %#', async (quiz, texto, botao) => {
    const onAbrir = vi.fn()
    render(<QuizDoDia quiz={quiz} onAbrir={onAbrir} />)
    expect(screen.getByText(texto)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: botao }))
    expect(onAbrir).toHaveBeenCalled()
  })

  it('sem quiz não mostra botão', () => {
    render(<QuizDoDia quiz={null} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

it('Dica: texto do dia, ou o que esperar', () => {
  const { rerender } = render(<Dica dica={RESUMO.dica} />)
  expect(screen.getByText(RESUMO.dica.texto)).toBeInTheDocument()
  rerender(<Dica dica={null} />)
  expect(screen.getByText('Amanhã tem uma nova.')).toBeInTheDocument()
})

describe('XpHistory', () => {
  it('soma o XP de cada um dos 7 dias até hoje', () => {
    const dias = xpPorDia(
      [
        { dia: '2026-12-24', xp: 5 },
        { dia: '2026-12-24', xp: 20 },
        { dia: '2026-12-01', xp: 9 },
      ],
      {
        hoje: '2026-12-24',
      }
    )
    expect(dias).toHaveLength(7)
    expect(dias.at(-1)).toMatchObject({ dia: '2026-12-24', xp: 25 })
    expect(dias.reduce((s, d) => s + d.xp, 0)).toBe(25)
  })

  it('lista os ganhos, abre o resto e aceita origem nova', async () => {
    const eventos = Array.from({ length: 7 }, (_, i) => ({
      ...HISTORICO.eventos[0],
      id: `e${i}`,
      descricao: `Ganho ${i}`,
      origem: 'NOVA',
    }))
    render(<XpHistory historico={{ totalXp: 35, eventos }} />)
    expect(screen.getByText('Na semana, 35 XP')).toBeInTheDocument()
    expect(screen.queryByText('Ganho 6')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver mais 2' }))
    expect(screen.getByText('Ganho 6')).toBeInTheDocument()
  })

  it('semana sem XP sugere o quiz', () => {
    render(<XpHistory historico={{ totalXp: 0, eventos: [] }} />)
    expect(screen.getByText(/Que tal o quiz/)).toBeInTheDocument()
  })
})

describe('Conquistas', () => {
  it('quase lá só com o que já começou, e abre o detalhe', async () => {
    render(<Conquistas catalogo={CATALOGO} />)
    const quase = screen.getByRole('heading', { name: 'Quase lá' }).closest('section')
    expect(within(quase).getAllByRole('button')).toHaveLength(1)
    await userEvent.click(within(quase).getByRole('button', { name: /Semana firme/ }))
    const janela = screen.getByRole('dialog', { name: 'Semana firme' })
    expect(janela).toHaveTextContent('Mantenha 7 dias de sequência.')
    expect(janela).toHaveTextContent('3 de 7')
    expect(janela).toHaveTextContent('40 XP')
  })

  it('filtra por situação e busca sem acento, conta e limpa', async () => {
    render(<Conquistas catalogo={CATALOGO} />)
    expect(screen.getByText('Você tem 2 de 4')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Faltam' }))
    expect(screen.getByRole('status')).toHaveTextContent('2 conquistas')
    await userEvent.type(screen.getByRole('searchbox'), 'sequencia')
    expect(screen.getByRole('status')).toHaveTextContent(/^1 conquista(?!s)/)
    expect(screen.queryByRole('region', { name: 'Metas' })).not.toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox'), 'zzz')
    expect(screen.getByText('Nenhuma conquista com esses filtros.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(screen.getByRole('region', { name: 'Metas' })).toHaveTextContent('1 de 2')
  })
})

describe('GamificationToggle', () => {
  it('ligar é direto; desligar pede confirmação', async () => {
    const onChange = vi.fn().mockResolvedValue()
    const { rerender } = render(<GamificationToggle ativa={false} onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch', { name: 'Jogo ligado' }))
    expect(onChange).toHaveBeenCalledWith(true)
    rerender(<GamificationToggle ativa onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch', { name: 'Jogo ligado' }))
    expect(onChange).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: 'Desligar' }))
    expect(onChange).toHaveBeenLastCalledWith(false)
  })
})
