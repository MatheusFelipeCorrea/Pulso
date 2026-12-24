import { Brain, Receipt, Sparkles, Swords, Target, Trophy } from 'lucide-react'
import { GamificationBlock, BlocoVazio } from './GamificationBlock.jsx'
import { formatarDataHora } from '@/utils/gamification/achievementsView.js'

const ORIGENS = {
  TRANSACAO: { icone: Receipt, rotulo: 'Transação' },
  QUIZ_ACERTO: { icone: Brain, rotulo: 'Quiz' },
  QUIZ_CONCLUIDO: { icone: Brain, rotulo: 'Quiz' },
  QUIZ_PERFEITO: { icone: Brain, rotulo: 'Quiz' },
  META_CONCLUIDA: { icone: Target, rotulo: 'Meta' },
  DESAFIO: { icone: Swords, rotulo: 'Desafio' },
  CONQUISTA: { icone: Trophy, rotulo: 'Conquista' },
}

/** Ganhos de XP da semana. `historico` = `{ totalXp, eventos: [{ id, origem, descricao, xp, criadoEm }] }`. */
export function XpHistory({ historico, loading, error, onRetry, className }) {
  const eventos = historico?.eventos ?? []

  return (
    <GamificationBlock
      title="Histórico de XP"
      subtitle={historico ? `Total da semana: +${historico.totalXp} XP` : null}
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={className}
      empty={
        historico && !eventos.length ? (
          <BlocoVazio icone={<Sparkles size={20} />}>Nenhum XP esta semana — que tal o quiz?</BlocoVazio>
        ) : null
      }
    >
      {eventos.length ? (
        <ul className="ach-xp">
          {eventos.map((evento) => {
            const origem = ORIGENS[evento.origem] ?? { icone: Sparkles, rotulo: 'XP' }
            const Icone = origem.icone
            return (
              <li key={evento.id} className="ach-xp__item">
                <span className="ach-xp__icone" aria-hidden="true">
                  <Icone size={16} />
                </span>
                <div className="ach-xp__texto">
                  <p className="ach-xp__descricao">{evento.descricao}</p>
                  <p className="ach-xp__data">{formatarDataHora(evento.criadoEm)}</p>
                </div>
                <span className="ach-xp__valor">+{evento.xp} XP</span>
              </li>
            )
          })}
        </ul>
      ) : null}
    </GamificationBlock>
  )
}
