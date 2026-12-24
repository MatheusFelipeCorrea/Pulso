import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { AchievementBadge } from './AchievementBadge/AchievementBadge.jsx'
import { GamificationBlock } from './GamificationBlock.jsx'
import { miniaturasDoResumo } from '@/utils/gamification/achievementsView.js'

/**
 * "21 de 76 desbloqueadas" + 12 mini badges (recentes primeiro, completando com as bloqueadas mais próximas).
 * Clicar numa miniatura abre o detalhe.
 */
export function AchievementsSummary({
  conquistas,
  catalogo,
  loading,
  error,
  onRetry,
  onSelecionar,
  onVerTodas,
  className,
}) {
  const itens = miniaturasDoResumo(catalogo ?? [], 12)

  return (
    <GamificationBlock
      title="Conquistas"
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={className}
      actions={
        conquistas && onVerTodas ? (
          <button type="button" className="ach-link" onClick={onVerTodas}>
            Ver todas
          </button>
        ) : null
      }
    >
      {conquistas ? (
        <div className="ach-resumo">
          <p className="ach-resumo__contagem">
            <strong>{conquistas.desbloqueadas}</strong> de {conquistas.total} desbloqueadas
          </p>
          <div className="ach-resumo__trilha" aria-hidden="true">
            <span style={{ width: `${conquistas.total ? (conquistas.desbloqueadas / conquistas.total) * 100 : 0}%` }} />
          </div>
          {itens.length ? (
            <ul className="ach-resumo__badges" aria-label="Conquistas em destaque">
              {itens.map((c) => (
                <li key={c.codigo}>
                  <Tooltip content={c.nome} fullWidth>
                    <button
                      type="button"
                      className="ach-resumo__badge"
                      onClick={() => onSelecionar?.(c.codigo)}
                      aria-label={`${c.nome}, ${c.desbloqueada ? 'desbloqueada' : 'bloqueada'}`}
                    >
                      <AchievementBadge
                        nome={c.nome}
                        raridade={c.raridade}
                        categoria={c.categoria}
                        icone={c.icone}
                        desbloqueada={c.desbloqueada}
                        progresso={c.progresso}
                        size="sm"
                      />
                    </button>
                  </Tooltip>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </GamificationBlock>
  )
}
