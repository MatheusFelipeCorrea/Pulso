import { CalendarClock, CheckCircle2, Sparkles, Swords } from 'lucide-react'
import { ProgressBar } from '@/design-system/components/data-display/ProgressBar/ProgressBar.jsx'
import { GamificationBlock, BlocoVazio } from '../GamificationBlock.jsx'
import {
  DIFICULDADES,
  nomeDoMes,
  situacaoDoDesafio,
  textoDeDiasRestantes,
  textoDoProgresso,
} from '@/utils/gamification/challengeFormat.js'

const VARIANTE_BARRA = { success: 'success', danger: 'danger', neutral: 'primary' }

/**
 * Banner do desafio do mês: título, descrição, barra de progresso, recompensa e dias restantes.
 * `desafio` = `resumo.desafio` (`null` quando ainda não existe).
 */
export function MonthlyChallenge({ desafio, loading, error, onRetry, className }) {
  const titulo = desafio ? `Desafio de ${nomeDoMes(desafio.mes)}` : 'Desafio do mês'
  const concluido = desafio?.status === 'CONCLUIDO'
  const situacao = desafio ? situacaoDoDesafio(desafio) : null
  const variante = VARIANTE_BARRA[situacao?.tom] ?? 'primary'

  return (
    <GamificationBlock
      title={titulo}
      loading={loading}
      error={error}
      onRetry={onRetry}
      icon={<Swords size={18} />}
      tone={concluido ? 'success' : 'primary'}
      className={`ach-desafio${concluido ? ' ach-desafio--concluido' : ''} ${className ?? ''}`}
      empty={
        desafio ? null : (
          <BlocoVazio icone={<Swords size={20} />}>
            O desafio do mês aparece aqui assim que você tiver movimentações para analisarmos.
          </BlocoVazio>
        )
      }
    >
      {desafio ? (
        <div className="ach-desafio__conteudo">
          <div className="ach-desafio__topo">
            <div>
              <h3 className="ach-desafio__titulo">{desafio.titulo}</h3>
              <p className="ach-desafio__descricao">{desafio.descricao}</p>
            </div>
            <div className="ach-desafio__selos">
              <span className="ach-selo ach-selo--xp">
                <Sparkles size={14} aria-hidden="true" /> +{desafio.recompensaXp} XP
              </span>
              <span className="ach-selo">{DIFICULDADES[desafio.dificuldade] ?? desafio.dificuldade}</span>
            </div>
          </div>

          <ProgressBar
            id="desafio-progresso"
            value={desafio.progresso}
            max={100}
            size="lg"
            variant={variante}
            label={textoDoProgresso(desafio)}
          />

          <div className="ach-desafio__rodape">
            {concluido ? (
              <p className="ach-desafio__estado ach-desafio__estado--success">
                <CheckCircle2 size={16} aria-hidden="true" /> Desafio concluído! +{desafio.recompensaXp} XP conquistados
              </p>
            ) : (
              <>
                {situacao ? (
                  <p className={`ach-desafio__estado ach-desafio__estado--${situacao.tom}`}>{situacao.texto}</p>
                ) : (
                  <span />
                )}
                {desafio.status === 'ATIVO' ? (
                  <p className="ach-desafio__dias">
                    <CalendarClock size={14} aria-hidden="true" /> {textoDeDiasRestantes(desafio.diasRestantes)}
                  </p>
                ) : null}
              </>
            )}
          </div>
        </div>
      ) : null}
    </GamificationBlock>
  )
}
