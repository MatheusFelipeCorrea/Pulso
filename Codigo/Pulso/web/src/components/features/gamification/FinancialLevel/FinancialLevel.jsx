import { useEffect, useState } from 'react'
import { ProgressBar } from '@/design-system/components/data-display/ProgressBar/ProgressBar.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { EloEmblem } from '../EloEmblem/EloEmblem.jsx'
import { EloPromotion } from '../EloPromotion/EloPromotion.jsx'
import { GamificationBlock } from '../GamificationBlock.jsx'
import { eloDe } from '@/utils/gamification/achievementTheme.js'
import {
  ORDEM_ELOS,
  eloAnterior,
  lerUltimoElo,
  posicaoDoElo,
  promocaoDesde,
  salvarUltimoElo,
} from '@/utils/gamification/eloProgress.js'

const numero = (n) => Number(n).toLocaleString('pt-BR')

/**
 * Elo e XP em destaque: brasão grande, "Ouro III", barra até o próximo elo e a jornada de elos.
 * Ao subir de elo desde a última visita, abre a animação de promoção; clicar no brasão revê a animação.
 * `estatisticas` = `[{ rotulo, valor }]` (linha de números entre o elo e a jornada).
 * `xp` = `{ total, elo: { tier, divisao, rotulo, inicio, proximo: { rotulo, xp } | null } }`.
 */
export function FinancialLevel({ xp, estatisticas = [], loading, error, onRetry, className }) {
  const elo = xp?.elo
  const proximo = elo?.proximo
  const faltam = proximo ? Math.max(0, proximo.xp - xp.total) : 0

  const [ultimoVisto] = useState(lerUltimoElo)
  const [dispensadaAte, setDispensadaAte] = useState(-1)
  const [reprise, setReprise] = useState(null)

  const automatica = elo && posicaoDoElo(elo) > dispensadaAte ? promocaoDesde(ultimoVisto, elo) : null
  const promocao = reprise ?? automatica
  const anterior = elo ? eloAnterior(elo) : null

  useEffect(() => {
    if (elo?.tier) salvarUltimoElo(elo)
  }, [elo])

  const fecharPromocao = () => {
    setReprise(null)
    if (elo) setDispensadaAte(posicaoDoElo(elo))
  }

  const tierAtual = elo ? ORDEM_ELOS.indexOf(elo.tier) : -1

  return (
    <GamificationBlock
      title="Nível financeiro"
      tone="primary"
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={`ach-heroi ${className ?? ''}`}
    >
      {elo ? (
        <div className="ach-nivel">
          <div className="ach-nivel__principal">
            <Tooltip content={anterior ? 'Rever animação de promoção' : null}>
              <button
                type="button"
                className="ach-nivel__brasao"
                data-tier={String(elo.tier).toLowerCase()}
                onClick={() => anterior && setReprise({ de: anterior, para: elo })}
                disabled={!anterior}
                aria-label={`Elo ${elo.rotulo}${anterior ? ', rever animação de promoção' : ''}`}
              >
                <span className="ach-nivel__halo" aria-hidden="true" />
                <EloEmblem tier={elo.tier} divisao={elo.divisao} size="xl" />
              </button>
            </Tooltip>
            <div className="ach-nivel__info">
              <p className="ach-nivel__elo">{elo.rotulo}</p>
              <p className="ach-nivel__xp">{numero(xp.total)} XP no total</p>
              {proximo ? (
                <div className="ach-nivel__barra">
                  <ProgressBar
                    id="nivel-xp"
                    value={xp.total - elo.inicio}
                    max={proximo.xp - elo.inicio}
                    size="lg"
                    label={`${numero(xp.total - elo.inicio)} / ${numero(proximo.xp - elo.inicio)} XP nesta divisão`}
                  />
                  <p className="ach-nivel__detalhe">
                    Faltam {numero(faltam)} XP para {proximo.rotulo}
                  </p>
                </div>
              ) : (
                <p className="ach-nivel__detalhe">Elo máximo · {numero(xp.total)} XP</p>
              )}
            </div>
          </div>

          {estatisticas.length ? (
            <dl className="ach-stats">
              {estatisticas.map((s) => (
                <div key={s.rotulo} className="ach-stats__item">
                  <dt>{s.rotulo}</dt>
                  <dd>{s.valor}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <ol className="ach-escada" aria-label="Jornada de elos">
            {ORDEM_ELOS.map((tier, i) => {
              let estado = 'futuro'
              if (i < tierAtual) estado = 'passado'
              else if (i === tierAtual) estado = 'atual'
              return (
                <li key={tier} className="ach-escada__degrau" data-estado={estado}>
                  <EloEmblem tier={tier} size="sm" />
                  <span>{eloDe(tier).nome}</span>
                </li>
              )
            })}
          </ol>
        </div>
      ) : null}
      {promocao ? <EloPromotion de={promocao.de} para={promocao.para} onClose={fecharPromocao} /> : null}
    </GamificationBlock>
  )
}
