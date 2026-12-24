import { Target } from 'lucide-react'
import { ProgressBar } from '@/design-system/components/data-display/ProgressBar/ProgressBar.jsx'
import { AchievementBadge } from './AchievementBadge/AchievementBadge.jsx'
import { GamificationBlock, BlocoVazio } from './GamificationBlock.jsx'
import { proximasConquistas } from '@/utils/gamification/achievementsView.js'

const QUANTIDADE = 3

/** "Quase lá": as conquistas bloqueadas com mais progresso, com a barra e quanto falta. */
export function AlmostThere({ catalogo, loading, error, onRetry, onSelecionar, className }) {
  const itens = proximasConquistas(catalogo ?? [])
    .filter((c) => c.progresso?.alvo && Number(c.progresso.atual) > 0)
    .slice(0, QUANTIDADE)

  return (
    <GamificationBlock
      title="Quase lá"
      subtitle="As conquistas mais perto de desbloquear"
      icon={<Target size={18} />}
      tone="success"
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={className}
      empty={
        catalogo && !itens.length ? (
          <BlocoVazio icone={<Target size={20} />}>
            Nenhuma conquista em andamento ainda — registre uma transação para começar.
          </BlocoVazio>
        ) : null
      }
    >
      {itens.length ? (
        <ul className="ach-quase">
          {itens.map((c, i) => {
            const faltam = Math.max(0, Number(c.progresso.alvo) - Number(c.progresso.atual))
            return (
              <li key={c.codigo}>
                <button type="button" className="ach-quase__item" onClick={() => onSelecionar?.(c.codigo)}>
                  <AchievementBadge
                    nome={c.nome}
                    raridade={c.raridade}
                    categoria={c.categoria}
                    icone={c.icone}
                    desbloqueada={false}
                    progresso={c.progresso}
                    size="sm"
                  />
                  <span className="ach-quase__texto">
                    <span className="ach-quase__nome">{c.nome}</span>
                    <ProgressBar
                      id={`quase-${i}`}
                      value={Number(c.progresso.atual)}
                      max={Number(c.progresso.alvo)}
                      size="sm"
                      variant="success"
                    />
                    <span className="ach-quase__falta">
                      {`${c.progresso.atual} de ${c.progresso.alvo} · ${faltam === 1 ? 'falta' : 'faltam'} ${faltam}`}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </GamificationBlock>
  )
}
