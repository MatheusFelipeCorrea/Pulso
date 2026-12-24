import { Brain } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { GamificationBlock, BlocoVazio } from './GamificationBlock.jsx'

/**
 * Card do quiz do dia nos 3 estados: pendente, em andamento e concluído. O botão abre o `DailyQuizModal`.
 * `quizHoje` = `{ status, total, respondidas, acertos, xpGanho, xpMaximo }`.
 */
export function DailyQuizCard({ quizHoje, loading, error, onRetry, onAbrir, className }) {
  const status = quizHoje?.status

  let corpo = null
  if (status === 'CONCLUIDO') {
    corpo = (
      <>
        <p className="ach-quiz__destaque">
          {quizHoje.acertos} de {quizHoje.total} acertos
        </p>
        <p className="ach-quiz__detalhe">+{quizHoje.xpGanho} XP ganhos hoje</p>
        <Button variant="outline" onClick={onAbrir}>
          Ver respostas
        </Button>
      </>
    )
  } else if (status === 'EM_ANDAMENTO') {
    corpo = (
      <>
        <p className="ach-quiz__destaque">
          Continuar · {quizHoje.respondidas} de {quizHoje.total}
        </p>
        <p className="ach-quiz__detalhe">
          Faltam {quizHoje.total - quizHoje.respondidas} perguntas para o bônus de conclusão
        </p>
        <Button variant="primary" onClick={onAbrir}>
          Continuar quiz
        </Button>
      </>
    )
  } else if (status === 'PENDENTE') {
    corpo = (
      <>
        <p className="ach-quiz__destaque">
          {quizHoje.total} perguntas · até +{quizHoje.xpMaximo} XP
        </p>
        <p className="ach-quiz__detalhe">Aprenda um pouco mais sobre finanças em poucos minutos.</p>
        <Button variant="primary" onClick={onAbrir}>
          Responder quiz
        </Button>
      </>
    )
  }

  return (
    <GamificationBlock
      title="Quiz do dia"
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={`ach-quiz${status === 'CONCLUIDO' ? ' ach-quiz--concluido' : ''} ${className ?? ''}`}
      empty={
        corpo ? null : <BlocoVazio icone={<Brain size={20} />}>O quiz do dia não está disponível agora.</BlocoVazio>
      }
    >
      {corpo ? (
        <div className="ach-quiz__conteudo" data-status={status}>
          <span className="ach-quiz__icone" aria-hidden="true">
            <Brain size={26} />
          </span>
          <div className="ach-quiz__texto">{corpo}</div>
        </div>
      ) : null}
    </GamificationBlock>
  )
}
