import { useState } from 'react'
import { useGamification } from '@/hooks/useGamification.js'
import { StreakCounter } from '@/components/features/gamification/StreakCounter/StreakCounter.jsx'
import { FinancialLevel } from '@/components/features/gamification/FinancialLevel/FinancialLevel.jsx'
import { AchievementsSummary } from '@/components/features/gamification/AchievementsSummary.jsx'
import { MonthlyChallenge } from '@/components/features/gamification/MonthlyChallenge/MonthlyChallenge.jsx'
import { AchievementsList } from '@/components/features/gamification/AchievementsList/AchievementsList.jsx'
import { AllAchievementsModal } from '@/components/features/gamification/AllAchievementsModal.jsx'
import { DailyTip } from '@/components/features/gamification/DailyTip.jsx'
import { DailyQuizCard } from '@/components/features/gamification/DailyQuizCard.jsx'
import { XpHistory } from '@/components/features/gamification/XpHistory.jsx'
import { GamificationToggle } from '@/components/features/gamification/GamificationToggle.jsx'
import { GamificationDisabled } from '@/components/features/gamification/GamificationDisabled.jsx'
import { DailyQuizModal } from '@/components/features/gamification/DailyQuiz/DailyQuizModal.jsx'
import { AlmostThere } from '@/components/features/gamification/AlmostThere.jsx'
import { ActivityCalendar } from '@/components/features/gamification/ActivityCalendar.jsx'
import { RankingCard } from '@/components/features/gamification/RankingCard.jsx'
import { estatisticasDoNivel } from '@/utils/gamification/achievementsView.js'

/** Estado de carregamento/erro de um bloco a partir do recurso do hook. */
const estadoDo = (recurso) => ({
  loading: recurso.carregando && !recurso.dados,
  error: recurso.erro && !recurso.dados ? recurso.erro : null,
  onRetry: () => recurso.recarregar(),
})

/**
 * Gamificação (PULSO-FEAT-107): streak, elo, conquistas, desafio do mês, dica, quiz e histórico de XP.
 * Cada bloco carrega e falha sozinho; com o módulo desligado a tela vira um convite para ativar.
 */
export default function AchievementsPage() {
  const g = useGamification()
  const [todasAberto, setTodasAberto] = useState(false)
  const [codigoInicial, setCodigoInicial] = useState(null)
  const [quizAberto, setQuizAberto] = useState(false)

  const resumo = g.resumo.dados
  const catalogo = g.conquistas.dados?.conquistas ?? []
  const estadoResumo = estadoDo(g.resumo)
  const estadoConquistas = estadoDo(g.conquistas)

  const abrirTodas = (codigo = null) => {
    setCodigoInicial(typeof codigo === 'string' ? codigo : null)
    setTodasAberto(true)
  }
  const fecharQuiz = () => {
    setQuizAberto(false)
    g.recarregar({ silencioso: true })
  }

  const desligada = g.moduloAtivo === false

  return (
    <div className="ach-page" aria-busy={g.resumo.carregando}>
      <header className="ach-page__header">
        <div className="ach-page__intro">
          <h1>Gamificação</h1>
          <p>Seu progresso financeiro</p>
        </div>
        {g.moduloAtivo !== null ? (
          <GamificationToggle
            className="ach-page__toggle"
            ativa={g.moduloAtivo}
            onChange={g.alternarModulo}
            disabled={g.alternando}
            erro={g.erroModulo}
          />
        ) : null}
      </header>

      {desligada ? (
        <GamificationDisabled onAtivar={() => g.alternarModulo(true)} ativando={g.alternando} erro={g.erroModulo} />
      ) : (
        <>
          <div className="ach-grid ach-grid--topo">
            <FinancialLevel
              xp={resumo?.xp}
              estatisticas={estatisticasDoNivel(resumo, g.historico.dados)}
              {...estadoResumo}
            />
            <div className="ach-pilha">
              <StreakCounter streak={resumo?.streak} {...estadoResumo} />
              <AchievementsSummary
                conquistas={resumo?.conquistas}
                catalogo={catalogo}
                {...estadoResumo}
                onSelecionar={abrirTodas}
                onVerTodas={() => abrirTodas()}
              />
            </div>
          </div>

          <MonthlyChallenge desafio={resumo?.desafio} {...estadoResumo} className="ach-page__desafio" />

          <AchievementsList
            catalogo={catalogo}
            {...estadoConquistas}
            onSelecionar={abrirTodas}
            onVerTodas={() => abrirTodas()}
            className="ach-page__vitrine"
          />

          <div className="ach-grid ach-grid--meio">
            <AlmostThere
              catalogo={g.conquistas.dados ? catalogo : null}
              {...estadoConquistas}
              onSelecionar={abrirTodas}
            />
            <ActivityCalendar atividade={resumo?.atividade} streak={resumo?.streak} {...estadoResumo} />
            <RankingCard />
          </div>

          <div className="ach-grid ach-grid--base">
            <div className="ach-pilha">
              <DailyTip dica={resumo?.dica} {...estadoResumo} />
              <DailyQuizCard quizHoje={resumo?.quizHoje} {...estadoResumo} onAbrir={() => setQuizAberto(true)} />
            </div>
            <XpHistory historico={g.historico.dados} {...estadoDo(g.historico)} className="ach-historico" />
          </div>
        </>
      )}

      <AllAchievementsModal
        isOpen={todasAberto && !desligada}
        onClose={() => setTodasAberto(false)}
        catalogo={catalogo}
        codigoInicial={codigoInicial}
      />
      <DailyQuizModal isOpen={quizAberto} onClose={fecharQuiz} onConcluido={() => g.recarregar({ silencioso: true })} />
    </div>
  )
}
