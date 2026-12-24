import { useState } from 'react'
import { Pause, Play, Trophy } from 'lucide-react'
import { AchievementCard } from '../AchievementCard/AchievementCard.jsx'
import { GamificationBlock, BlocoVazio } from '../GamificationBlock.jsx'
import { desbloqueadasRecentes, proximasConquistas } from '@/utils/gamification/achievementsView.js'

const MAX_POR_FAIXA = 14
const MINIMO_NA_FAIXA = 8

/** Repete a lista até a faixa ter itens suficientes para o loop não ficar com buraco. */
const preencher = (lista) => {
  if (!lista.length) return []
  const copia = []
  while (copia.length < MINIMO_NA_FAIXA) copia.push(...lista)
  return copia
}

function Faixa({ itens, sentido, rotulo, onSelecionar }) {
  if (!itens.length) return null
  const cheia = preencher(itens)
  const duracao = Math.max(24, cheia.length * 5)
  // só a 1ª volta é lida por leitores de tela e recebe foco; repetições e a cópia do loop são decorativas
  const pista = [
    ...cheia.map((c, i) => ({ c, chave: `${c.codigo}-${i}`, decorativo: i >= itens.length })),
    ...cheia.map((c, i) => ({ c, chave: `copia-${c.codigo}-${i}`, decorativo: true })),
  ]

  return (
    <div className="ach-faixa" data-sentido={sentido}>
      <ul className="ach-faixa__trilho" aria-label={rotulo} style={{ '--ach-duracao': `${duracao}s` }}>
        {pista.map(({ c, chave, decorativo }) => (
          <li key={chave} aria-hidden={decorativo || undefined} inert={decorativo || undefined}>
            <AchievementCard conquista={c} onClick={onSelecionar} decorativo={decorativo} />
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Vitrine: duas faixas em loop, em sentidos opostos — a de cima com as desbloqueadas e a de baixo com
 * as próximas. Pausa no hover/foco e pelo botão; com movimento reduzido vira grade estática.
 */
export function AchievementsList({ catalogo, loading, error, onRetry, onSelecionar, onVerTodas, className }) {
  const [pausada, setPausada] = useState(false)
  const desbloqueadas = desbloqueadasRecentes(catalogo ?? []).slice(0, MAX_POR_FAIXA)
  const proximas = proximasConquistas(catalogo ?? []).slice(0, MAX_POR_FAIXA)
  const vazio = !desbloqueadas.length && !proximas.length

  return (
    <GamificationBlock
      title="Vitrine de conquistas"
      subtitle="As suas e as próximas a desbloquear"
      loading={loading}
      error={error}
      onRetry={onRetry}
      className={className}
      actions={
        <>
          <button
            type="button"
            className="ach-botao-texto"
            aria-pressed={pausada}
            onClick={() => setPausada((p) => !p)}
          >
            {pausada ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            {pausada ? 'Retomar animação' : 'Pausar animação'}
          </button>
          {onVerTodas ? (
            <button type="button" className="ach-link" onClick={onVerTodas}>
              Ver todas
            </button>
          ) : null}
        </>
      }
      empty={
        vazio ? (
          <BlocoVazio icone={<Trophy size={20} />}>
            As conquistas aparecem aqui assim que o catálogo carregar.
          </BlocoVazio>
        ) : null
      }
    >
      <div className="ach-vitrine" data-pausada={pausada}>
        {desbloqueadas.length ? (
          <Faixa
            itens={desbloqueadas}
            sentido="esquerda"
            rotulo="Conquistas desbloqueadas"
            onSelecionar={onSelecionar}
          />
        ) : (
          <p className="ach-vitrine__aviso">Você ainda não desbloqueou conquistas. Veja as primeiras abaixo.</p>
        )}
        <Faixa itens={proximas} sentido="direita" rotulo="Próximas conquistas" onSelecionar={onSelecionar} />
      </div>
    </GamificationBlock>
  )
}
