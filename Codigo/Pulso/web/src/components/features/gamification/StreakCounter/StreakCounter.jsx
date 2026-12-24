import { Trophy } from 'lucide-react'
import { GamificationBlock } from '../GamificationBlock.jsx'

const Chama = ({ apagada }) => (
  <svg className={`ach-flame${apagada ? ' ach-flame--apagada' : ''}`} viewBox="0 0 64 64" aria-hidden="true">
    <path
      className="ach-flame__externa"
      d="M32 4c2 9-4 13-9 19-6 7-9 13-9 21 0 10 8 17 18 17s18-7 18-17c0-8-4-12-7-17-1 4-3 6-5 7 2-10-2-20-6-30z"
    />
    <path
      className="ach-flame__interna"
      d="M32 30c1 5-4 8-6 12-2 5 1 11 6 11s8-4 8-9c0-5-3-8-5-10-1 2-2 3-3 3 1-3 1-5 0-7z"
    />
  </svg>
)

const diasTexto = (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`

/**
 * Chama do streak: ativa (animada), em risco (fraca, ainda sem atividade hoje) ou zerada.
 * `streak` = `{ atual, recorde, ativoHoje, emRisco }`.
 */
export function StreakCounter({ streak, loading, error, onRetry, className }) {
  const atual = streak?.atual ?? 0
  const zerado = atual === 0
  const emRisco = !zerado && Boolean(streak?.emRisco)

  let estado = 'ativo'
  if (zerado) estado = 'zerado'
  else if (emRisco) estado = 'risco'

  return (
    <GamificationBlock
      title="Sequência"
      loading={loading}
      error={error}
      onRetry={onRetry}
      tone={estado === 'ativo' ? 'amber' : null}
      className={`ach-streak ach-streak--${estado} ${className ?? ''}`}
    >
      <div className="ach-streak__conteudo" data-estado={estado}>
        <Chama apagada={zerado || emRisco} />
        <div className="ach-streak__texto">
          {zerado ? (
            <>
              <p className="ach-streak__valor">Comece hoje</p>
              <p className="ach-streak__detalhe">Registre uma transação ou faça o quiz para iniciar sua sequência.</p>
            </>
          ) : (
            <>
              <p className="ach-streak__valor">
                <strong>{atual}</strong> {atual === 1 ? 'dia consecutivo' : 'dias consecutivos'}
              </p>
              <p className="ach-streak__detalhe">
                <Trophy size={14} aria-hidden="true" /> Maior: {diasTexto(streak?.recorde ?? atual)}
              </p>
              {emRisco ? (
                <p className="ach-streak__aviso" role="status">
                  Faça o quiz ou registre algo hoje para não perder a sequência.
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </GamificationBlock>
  )
}
