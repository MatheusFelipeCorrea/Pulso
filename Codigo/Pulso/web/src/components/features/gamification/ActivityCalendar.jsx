import { CalendarDays } from 'lucide-react'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { GamificationBlock, BlocoVazio } from './GamificationBlock.jsx'
import { calendarioDeAtividade } from '@/utils/gamification/achievementsView.js'

const CABECALHO = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

/**
 * Calendário dos últimos dias (padrão 35) com os dias ativos do streak acesos, semana por linha.
 * `atividade` = `resumo.atividade` (`{ dias, ativos: ['AAAA-MM-DD'] }`).
 */
export function ActivityCalendar({ atividade, streak, loading, error, onRetry, className }) {
  const { semanas, ativos, dias } = calendarioDeAtividade(atividade, undefined, streak)

  return (
    <GamificationBlock
      title="Atividade"
      subtitle={atividade ? `${ativos} de ${dias} dias com atividade` : null}
      icon={<CalendarDays size={18} />}
      tone="amber"
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={className}
      empty={
        !loading && !error && !atividade ? (
          <BlocoVazio icone={<CalendarDays size={20} />}>O calendário aparece aqui em instantes.</BlocoVazio>
        ) : null
      }
    >
      {atividade ? (
        <div className="ach-calendario">
          <div className="ach-calendario__grade" role="img" aria-label={`${ativos} de ${dias} dias com atividade`}>
            {CABECALHO.map((letra, i) => (
              <span key={`cab-${i}`} className="ach-calendario__cabecalho" aria-hidden="true">
                {letra}
              </span>
            ))}
            {semanas.flat().map((celula, i) =>
              celula ? (
                <Tooltip
                  key={celula.dia}
                  content={`${celula.rotulo}${celula.ativo ? ' · ativo' : ''}`}
                  delay={100}
                  fullWidth
                  wrapperClassName="ach-calendario__dica"
                >
                  <span
                    className="ach-calendario__dia"
                    data-ativo={celula.ativo || undefined}
                    data-hoje={celula.hoje || undefined}
                  />
                </Tooltip>
              ) : (
                <span key={`vazio-${i}`} className="ach-calendario__dia ach-calendario__dia--fora" />
              )
            )}
          </div>
          <div className="ach-calendario__legenda">
            {streak?.atual ? (
              <span>
                <strong>{streak.atual}</strong> {streak.atual === 1 ? 'dia seguido' : 'dias seguidos'} agora
              </span>
            ) : (
              <span>Sem sequência ativa</span>
            )}
            <span className="ach-calendario__chaves" aria-hidden="true">
              <i /> sem atividade <i data-ativo="true" /> ativo
            </span>
          </div>
        </div>
      ) : null}
    </GamificationBlock>
  )
}
