import { Brain, Receipt, Sparkles, Swords, Target, Trophy } from 'lucide-react'
import { GamificationBlock, BlocoVazio } from './GamificationBlock.jsx'
import { formatarDataHora, xpPorDia } from '@/utils/gamification/achievementsView.js'

const ORIGENS = {
  TRANSACAO: { icone: Receipt, rotulo: 'Transação' },
  QUIZ_ACERTO: { icone: Brain, rotulo: 'Quiz' },
  QUIZ_CONCLUIDO: { icone: Brain, rotulo: 'Quiz' },
  QUIZ_PERFEITO: { icone: Brain, rotulo: 'Quiz' },
  META_CONCLUIDA: { icone: Target, rotulo: 'Meta' },
  DESAFIO: { icone: Swords, rotulo: 'Desafio' },
  CONQUISTA: { icone: Trophy, rotulo: 'Conquista' },
}

/** Barrinhas com o XP de cada dia da semana (hoje à direita). */
function GraficoDaSemana({ eventos }) {
  const dias = xpPorDia(eventos)
  const maximo = Math.max(1, ...dias.map((d) => d.xp))
  const descricao = dias.map((d) => `${d.rotulo} ${d.xp} XP`).join(', ')

  return (
    <div className="ach-semana" role="img" aria-label={`XP por dia: ${descricao}`}>
      {dias.map((d, i) => (
        <div key={d.dia} className="ach-semana__dia" data-hoje={i === dias.length - 1 || undefined}>
          <span className="ach-semana__valor">{d.xp ? `+${d.xp}` : ''}</span>
          <span className="ach-semana__barra" style={{ height: `${Math.max(4, (d.xp / maximo) * 100)}%` }} />
          <span className="ach-semana__rotulo">{d.rotulo}</span>
        </div>
      ))}
    </div>
  )
}

/** Ganhos de XP da semana. `historico` = `{ totalXp, eventos: [{ id, origem, descricao, xp, dia, criadoEm }] }`. */
export function XpHistory({ historico, loading, error, onRetry, className }) {
  const eventos = historico?.eventos ?? []

  return (
    <GamificationBlock
      title="Histórico de XP"
      subtitle={historico ? `Total da semana: +${historico.totalXp} XP` : null}
      icon={<Sparkles size={18} />}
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
        <>
          <GraficoDaSemana eventos={eventos} />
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
        </>
      ) : null}
    </GamificationBlock>
  )
}
