import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Gamepad2, Settings2 } from 'lucide-react'
import { Conquistas } from '@/components/features/gamification/Conquistas.jsx'
import { DailyQuizModal } from '@/components/features/gamification/DailyQuiz/DailyQuizModal.jsx'
import { EloHeroi } from '@/components/features/gamification/EloHeroi.jsx'
import { Desafio, Dica, QuizDoDia, Sequencia } from '@/components/features/gamification/Hoje.jsx'
import { Parte } from '@/components/features/gamification/Parte.jsx'
import { RankingCard } from '@/components/features/gamification/RankingCard.jsx'
import { XpHistory } from '@/components/features/gamification/XpHistory.jsx'
import { Trofeu } from '@/components/illustrations/desenhos/Trofeu.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { useGamification } from '@/hooks/useGamification.js'

const ABAS = [
  { value: 'hoje', label: 'Hoje' },
  { value: 'conquistas', label: 'Conquistas' },
  { value: 'ranking', label: 'Ranking' },
]

/** Gamificação (PULSO-FEAT-107): elo no topo e o resto em abas. Cada parte carrega e falha sozinha. */
export default function AchievementsPage() {
  const g = useGamification()
  const [params, setParams] = useSearchParams()
  const [quizAberto, setQuizAberto] = useState(false)
  const aba = ABAS.some((a) => a.value === params.get('parte')) ? params.get('parte') : 'hoje'
  const resumo = g.resumo.dados

  if (g.moduloAtivo === false) {
    return (
      <Tela titulo="Gamificação">
        <EmptyState
          title="O jogo tá desligado"
          description="Liga pra ter sequência, elo, conquistas, desafio do mês e o quiz do dia. O que você já ganhou tá guardado."
          desenho={<Trofeu />}
          action={{ label: 'Ligar o jogo', onClick: () => g.alternarModulo(true), leftIcon: <Gamepad2 size={18} /> }}
        />
        {g.erroModulo ? (
          <p className="pergunta__erro" role="alert">
            {g.erroModulo}
          </p>
        ) : null}
      </Tela>
    )
  }

  return (
    <Tela
      titulo="Gamificação"
      acoes={
        <Link to="/settings/gamificacao" className="voltar">
          <Settings2 size={18} aria-hidden="true" />
          Ajustar
        </Link>
      }
    >
      <Parte recurso={g.resumo} altura={210}>
        {resumo?.xp ? <EloHeroi xp={resumo.xp} /> : null}
      </Parte>
      <Chips
        inline
        aria-label="Partes do jogo"
        value={aba}
        onChange={(nova) => setParams(nova === 'hoje' ? {} : { parte: nova }, { replace: true })}
        options={ABAS}
      />
      {aba === 'hoje' ? (
        <>
          {resumo ? (
            <div className="jogo-hoje">
              <QuizDoDia quiz={resumo.quizHoje} onAbrir={() => setQuizAberto(true)} />
              <Desafio desafio={resumo.desafio} />
              <Dica dica={resumo.dica} />
            </div>
          ) : null}
          <div className="duas">
            {resumo ? <Sequencia streak={resumo.streak} atividade={resumo.atividade} /> : null}
            <Parte recurso={g.historico}>
              <XpHistory historico={g.historico.dados ?? {}} />
            </Parte>
          </div>
        </>
      ) : null}
      {aba === 'conquistas' ? (
        <Parte recurso={g.conquistas} altura={420}>
          <Conquistas catalogo={g.conquistas.dados?.conquistas ?? []} />
        </Parte>
      ) : null}
      {aba === 'ranking' ? <RankingCard /> : null}
      <DailyQuizModal
        isOpen={quizAberto}
        onClose={() => {
          setQuizAberto(false)
          g.recarregar({ silencioso: true })
        }}
        onConcluido={() => g.recarregar({ silencioso: true })}
      />
    </Tela>
  )
}
