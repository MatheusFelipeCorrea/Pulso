import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { eloDe } from '@/utils/gamification/achievementTheme.js'
import {
  ORDEM_ELOS,
  eloAnterior,
  lerUltimoElo,
  posicaoDoElo,
  promocaoDesde,
  salvarUltimoElo,
} from '@/utils/gamification/eloProgress.js'
import { EloEmblem } from './EloEmblem/EloEmblem.jsx'
import { EloPromotion } from './EloPromotion/EloPromotion.jsx'

const numero = (n) => Number(n).toLocaleString('pt-BR')

/** Elo da pessoa e o caminho até o último. Se ela subiu desde a última visita, comemora. */
export function EloHeroi({ xp }) {
  const { elo } = xp
  const { proximo } = elo
  const [ultimoVisto] = useState(lerUltimoElo)
  const [dispensadaAte, setDispensadaAte] = useState(-1)
  const [reprise, setReprise] = useState(null)
  const automatica = posicaoDoElo(elo) > dispensadaAte ? promocaoDesde(ultimoVisto, elo) : null
  const promocao = reprise ?? automatica
  const anterior = eloAnterior(elo)
  const atual = ORDEM_ELOS.indexOf(elo.tier)

  useEffect(() => {
    if (elo.tier) salvarUltimoElo(elo)
  }, [elo])

  return (
    <section className="heroi elo-heroi" aria-label="Seu elo">
      <EloEmblem tier={elo.tier} divisao={elo.divisao} size="xl" />
      <div className="elo-heroi__texto">
        <h2>{elo.rotulo}</h2>
        <p>
          {proximo
            ? `Faltam ${numero(Math.max(0, proximo.xp - xp.total))} XP pra ${proximo.rotulo}`
            : 'Você chegou no topo!'}
        </p>
        <div
          className="elo-heroi__barra"
          role="progressbar"
          aria-label="Caminho até o próximo elo"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(elo.progresso ?? 100)}
        >
          <span style={{ width: `${elo.progresso ?? 100}%` }} />
        </div>
        <p>{numero(xp.total)} XP até agora</p>
        {anterior ? (
          <button type="button" className="btn-heroi" onClick={() => setReprise({ de: anterior, para: elo })}>
            <RotateCcw size={17} aria-hidden="true" />
            Ver a subida de novo
          </button>
        ) : null}
      </div>
      <ol className="elo-heroi__escada" aria-label="Todos os elos">
        {ORDEM_ELOS.map((tier, i) => (
          <li
            key={tier}
            data-estado={i < atual ? 'passou' : i === atual ? 'atual' : 'falta'}
            aria-current={i === atual ? 'step' : undefined}
          >
            <EloEmblem tier={tier} size="sm" />
            {eloDe(tier).nome}
          </li>
        ))}
      </ol>
      {promocao ? (
        <EloPromotion
          de={promocao.de}
          para={promocao.para}
          onClose={() => {
            setReprise(null)
            setDispensadaAte(posicaoDoElo(elo))
          }}
        />
      ) : null}
    </section>
  )
}
