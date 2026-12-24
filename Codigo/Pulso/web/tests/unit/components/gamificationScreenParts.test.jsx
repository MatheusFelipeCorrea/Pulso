import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StreakCounter } from '@/components/features/gamification/StreakCounter/StreakCounter.jsx'
import { FinancialLevel } from '@/components/features/gamification/FinancialLevel/FinancialLevel.jsx'
import { MonthlyChallenge } from '@/components/features/gamification/MonthlyChallenge/MonthlyChallenge.jsx'
import { DailyQuizCard } from '@/components/features/gamification/DailyQuizCard.jsx'
import { DailyTip } from '@/components/features/gamification/DailyTip.jsx'
import { XpHistory } from '@/components/features/gamification/XpHistory.jsx'
import { GamificationToggle } from '@/components/features/gamification/GamificationToggle.jsx'
import { AchievementsList } from '@/components/features/gamification/AchievementsList/AchievementsList.jsx'
import { calendarioDeAtividade, estatisticasDoNivel, xpPorDia } from '@/utils/gamification/achievementsView.js'
import { AlmostThere } from '@/components/features/gamification/AlmostThere.jsx'
import { CATALOGO, HISTORICO, RESUMO } from '../../mocks/gamificationFixtures.js'

// PULSO-TASK-264/265/266/267: blocos da tela de gamificação, estado a estado.
describe('StreakCounter', () => {
  it('ativo: mostra os dias e o recorde', () => {
    render(<StreakCounter streak={{ atual: 1, recorde: 4, ativoHoje: true, emRisco: false }} />)
    expect(screen.getByText('dia consecutivo')).toBeInTheDocument()
    expect(screen.getByText('Maior: 4 dias')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('em risco: avisa que falta atividade hoje', () => {
    render(<StreakCounter streak={{ atual: 3, recorde: 3, ativoHoje: false, emRisco: true }} />)
    expect(screen.getByRole('status')).toHaveTextContent('para não perder a sequência')
  })

  it('zerado: convida a começar', () => {
    render(<StreakCounter streak={{ atual: 0, recorde: 0, ativoHoje: false, emRisco: false }} />)
    expect(screen.getByText('Comece hoje')).toBeInTheDocument()
  })

  it('carregando e com erro', async () => {
    const onRetry = vi.fn()
    const { rerender } = render(<StreakCounter loading />)
    expect(screen.getByRole('status', { name: /Carregando/ })).toBeInTheDocument()

    rerender(<StreakCounter error="Falhou" onRetry={onRetry} />)
    await userEvent.click(screen.getByRole('button', { name: /Tentar novamente/ }))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('FinancialLevel', () => {
  it('mostra quanto falta para o próximo elo', () => {
    render(<FinancialLevel xp={RESUMO.xp} />)
    expect(screen.getByText('Faltam 80 XP para Bronze I')).toBeInTheDocument()
  })

  it('no elo máximo não há próximo', () => {
    const xp = {
      total: 90000,
      elo: { ...RESUMO.xp.elo, tier: 'LENDARIO', divisao: null, rotulo: 'Lendário', proximo: null },
    }
    render(<FinancialLevel xp={xp} />)
    expect(screen.getByText(/Elo máximo/)).toBeInTheDocument()
  })

  it('mostra a jornada de elos com o atual destacado', () => {
    render(<FinancialLevel xp={RESUMO.xp} />)
    const jornada = screen.getByRole('list', { name: 'Jornada de elos' })
    expect(jornada.querySelector('[data-estado="atual"]')).toHaveTextContent('Bronze')
    expect(jornada.querySelectorAll('[data-estado="futuro"]')).toHaveLength(5)
  })

  it('abre a animação de promoção quando o elo subiu desde a última visita', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'pulso:gamificacao:ultimo-elo',
      JSON.stringify({ tier: 'BRONZE', divisao: 'III', rotulo: 'Bronze III' })
    )
    render(<FinancialLevel xp={RESUMO.xp} />)

    const promo = screen.getByRole('dialog', { name: 'Promoção de elo' })
    expect(promo).toHaveTextContent('Bronze II')
    expect(promo).toHaveTextContent('Você subiu de Bronze III')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('pulso:gamificacao:ultimo-elo')).divisao).toBe('II')

    // clicar no brasão revê a animação
    await user.click(screen.getByRole('button', { name: /rever animação de promoção/ }))
    expect(screen.getByRole('dialog', { name: 'Promoção de elo' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    localStorage.clear()
  })

  it('sem elo anterior salvo não anima', () => {
    localStorage.clear()
    render(<FinancialLevel xp={RESUMO.xp} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('MonthlyChallenge', () => {
  it('sem desafio mostra o vazio', () => {
    render(<MonthlyChallenge desafio={null} />)
    expect(screen.getByText(/O desafio do mês aparece aqui/)).toBeInTheDocument()
  })

  it('em andamento: progresso, XP e dias restantes', () => {
    render(<MonthlyChallenge desafio={RESUMO.desafio} />)
    expect(screen.getByText('+100 XP')).toBeInTheDocument()
    expect(screen.getByText('Fácil')).toBeInTheDocument()
    expect(screen.getByText('6 de 15 dias')).toBeInTheDocument()
    expect(screen.getByText('7 dias restantes')).toBeInTheDocument()
  })

  it('concluído: mostra a recompensa conquistada', () => {
    render(
      <MonthlyChallenge desafio={{ ...RESUMO.desafio, status: 'CONCLUIDO', situacao: 'CONCLUIDO', progresso: 100 }} />
    )
    expect(screen.getByText(/Desafio concluído! \+100 XP conquistados/)).toBeInTheDocument()
  })

  it('limite estourado (fechamento): avisa que passou do limite', () => {
    render(
      <MonthlyChallenge
        desafio={{
          ...RESUMO.desafio,
          modelo: 'REDUZIR_CATEGORIA',
          unidade: 'BRL',
          fechamento: true,
          alvo: 300,
          atual: 340,
          situacao: 'PERDIDO',
        }}
      />
    )
    expect(screen.getByText('Passou do limite deste mês')).toBeInTheDocument()
    expect(screen.getByText('R$ 340,00 de R$ 300,00')).toBeInTheDocument()
  })
})

describe('DailyQuizCard', () => {
  const base = { total: 7, respondidas: 0, acertos: 0, xpGanho: 0, xpMaximo: 70 }

  it('pendente', async () => {
    const onAbrir = vi.fn()
    render(<DailyQuizCard quizHoje={{ ...base, status: 'PENDENTE' }} onAbrir={onAbrir} />)
    expect(screen.getByText('7 perguntas · até +70 XP')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Responder quiz' }))
    expect(onAbrir).toHaveBeenCalled()
  })

  it('em andamento', () => {
    render(<DailyQuizCard quizHoje={{ ...base, status: 'EM_ANDAMENTO', respondidas: 3 }} onAbrir={vi.fn()} />)
    expect(screen.getByText('Continuar · 3 de 7')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continuar quiz' })).toBeInTheDocument()
  })

  it('concluído', () => {
    render(
      <DailyQuizCard
        quizHoje={{ ...base, status: 'CONCLUIDO', respondidas: 7, acertos: 5, xpGanho: 45 }}
        onAbrir={vi.fn()}
      />
    )
    expect(screen.getByText('5 de 7 acertos')).toBeInTheDocument()
    expect(screen.getByText('+45 XP ganhos hoje')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver respostas' })).toBeInTheDocument()
  })

  it('sem quiz disponível', () => {
    render(<DailyQuizCard quizHoje={null} />)
    expect(screen.getByText('O quiz do dia não está disponível agora.')).toBeInTheDocument()
  })
})

describe('DailyTip', () => {
  it('mostra o tema e o texto', () => {
    render(<DailyTip dica={RESUMO.dica} />)
    expect(screen.getByText('Orçamento')).toBeInTheDocument()
    expect(screen.getByText('Separe 50% para necessidades.')).toBeInTheDocument()
  })

  it('sem dica', () => {
    render(<DailyTip dica={null} />)
    expect(screen.getByText('Volte amanhã para uma nova dica.')).toBeInTheDocument()
  })
})

describe('calendarioDeAtividade', () => {
  it('monta semanas de domingo a sábado terminando hoje, com os dias ativos acesos', () => {
    const { semanas, ativos, dias } = calendarioDeAtividade(
      { dias: 35, ativos: ['2026-11-20', '2026-12-24', '2026-10-01'] },
      '2026-12-24'
    )
    expect(dias).toBe(35)
    expect(ativos).toBe(2)
    semanas.forEach((s) => expect(s).toHaveLength(7))
    const celulas = semanas.flat().filter(Boolean)
    expect(celulas).toHaveLength(35)
    expect(celulas[0]).toMatchObject({ dia: '2026-11-20', rotulo: '20/11', ativo: true })
    // 20/11/2026 é sexta: 5 vazios antes
    expect(semanas[0].slice(0, 5)).toEqual([null, null, null, null, null])
    expect(celulas.at(-1)).toMatchObject({ dia: '2026-12-24', hoje: true, ativo: true })
  })
})

it('calendarioDeAtividade acende os dias da sequência atual mesmo sem registro', () => {
  const emRisco = calendarioDeAtividade({ dias: 35, ativos: [] }, '2026-12-24', {
    atual: 3,
    ativoHoje: false,
    emRisco: true,
  })
  const acesos = emRisco.semanas
    .flat()
    .filter((c) => c?.ativo)
    .map((c) => c.dia)
  expect(acesos).toEqual(['2026-12-21', '2026-12-22', '2026-12-23'])
  expect(calendarioDeAtividade({ dias: 35, ativos: [] }, '2026-12-24', { atual: 2, ativoHoje: false }).ativos).toBe(0)
})

describe('estatisticasDoNivel', () => {
  it('junta XP da semana, % de conquistas, recorde e desafio', () => {
    expect(estatisticasDoNivel(RESUMO, HISTORICO).map((s) => s.valor)).toEqual(['+25', '50%', '9 dias', '40%'])
    expect(estatisticasDoNivel({ ...RESUMO, desafio: null }, null).map((s) => s.valor)).toEqual([
      '—',
      '50%',
      '9 dias',
      '—',
    ])
    expect(estatisticasDoNivel(null, HISTORICO)).toEqual([])
  })
})

describe('AlmostThere', () => {
  it('lista as bloqueadas com progresso e abre o detalhe', async () => {
    const user = userEvent.setup()
    const onSelecionar = vi.fn()
    render(<AlmostThere catalogo={CATALOGO} onSelecionar={onSelecionar} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: /Semana firme/ }))
    expect(onSelecionar).toHaveBeenCalledWith('SEQUENCIA_7')
  })

  it('sem progresso em nenhuma mostra o vazio', () => {
    render(<AlmostThere catalogo={CATALOGO.filter((c) => c.codigo !== 'SEQUENCIA_7')} />)
    expect(screen.getByText(/Nenhuma conquista em andamento/)).toBeInTheDocument()
  })
})

describe('xpPorDia', () => {
  it('soma o XP de cada um dos 7 dias até hoje', () => {
    const dias = xpPorDia(HISTORICO.eventos, { hoje: '2026-12-24' })
    expect(dias).toHaveLength(7)
    expect(dias[0]).toMatchObject({ dia: '2026-12-18', rotulo: 'sex', xp: 0 })
    expect(dias[5]).toMatchObject({ dia: '2026-12-23', xp: 20 })
    expect(dias[6]).toMatchObject({ dia: '2026-12-24', rotulo: 'qui', xp: 5 })
  })
})

describe('XpHistory', () => {
  it('lista os ganhos da semana com data e valor', () => {
    render(<XpHistory historico={HISTORICO} />)
    expect(screen.getByText('Total da semana: +25 XP')).toBeInTheDocument()
    expect(screen.getByText('+5 XP')).toBeInTheDocument()
    expect(screen.getByText('24/12 às 11:30')).toBeInTheDocument()
  })

  it('origem desconhecida usa o ícone padrão', () => {
    const historico = {
      totalXp: 3,
      eventos: [{ id: 'x', origem: 'NOVA', descricao: 'Algo novo', xp: 3, criadoEm: '2026-12-24T12:00:00Z' }],
    }
    render(<XpHistory historico={historico} />)
    expect(screen.getByText('Algo novo')).toBeInTheDocument()
  })
})

describe('GamificationToggle', () => {
  it('ligar não pede confirmação', async () => {
    const onChange = vi.fn()
    render(<GamificationToggle ativa={false} onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch', { name: 'Gamificação ativa' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('exibe o erro recebido', () => {
    render(<GamificationToggle ativa onChange={vi.fn()} erro="Falhou" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
  })
})

describe('AchievementsList', () => {
  it('sem conquistas desbloqueadas avisa e mostra só a faixa das próximas', () => {
    render(<AchievementsList catalogo={CATALOGO.filter((c) => !c.desbloqueada)} />)
    expect(screen.getByText(/Você ainda não desbloqueou conquistas/)).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Conquistas desbloqueadas' })).not.toBeInTheDocument()
  })

  it('catálogo vazio mostra o vazio', () => {
    render(<AchievementsList catalogo={[]} />)
    expect(screen.getByText(/As conquistas aparecem aqui/)).toBeInTheDocument()
  })
})
