import { ProgressBar } from '@/design-system/components/data-display/ProgressBar/ProgressBar.jsx'
import { EloEmblem } from '../EloEmblem/EloEmblem.jsx'
import { GamificationBlock } from '../GamificationBlock.jsx'

const numero = (n) => Number(n).toLocaleString('pt-BR')

/**
 * Elo e XP: emblema, "Ouro III", barra até o próximo elo e quanto falta.
 * `xp` = `{ total, elo: { tier, divisao, rotulo, inicio, proximo: { rotulo, xp } | null } }`.
 */
export function FinancialLevel({ xp, loading, error, onRetry, className }) {
  const elo = xp?.elo
  const proximo = elo?.proximo
  const faltam = proximo ? Math.max(0, proximo.xp - xp.total) : 0

  return (
    <GamificationBlock title="Nível financeiro" loading={loading} error={error} onRetry={onRetry} className={className}>
      {elo ? (
        <div className="ach-nivel">
          <EloEmblem tier={elo.tier} divisao={elo.divisao} size="lg" />
          <div className="ach-nivel__texto">
            <p className="ach-nivel__elo">{elo.rotulo}</p>
            {proximo ? (
              <>
                <ProgressBar
                  id="nivel-xp"
                  value={xp.total - elo.inicio}
                  max={proximo.xp - elo.inicio}
                  size="md"
                  label={`${numero(xp.total)} / ${numero(proximo.xp)} XP`}
                />
                <p className="ach-nivel__detalhe">
                  Faltam {numero(faltam)} XP para {proximo.rotulo}
                </p>
              </>
            ) : (
              <p className="ach-nivel__detalhe">Elo máximo · {numero(xp.total)} XP</p>
            )}
          </div>
        </div>
      ) : null}
    </GamificationBlock>
  )
}
