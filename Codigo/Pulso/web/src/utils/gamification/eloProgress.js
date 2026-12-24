import { DIVISOES, ELOS, eloDe } from './achievementTheme.js'

export const ORDEM_ELOS = Object.keys(ELOS)

const CHAVE_ULTIMO_ELO = 'pulso:gamificacao:ultimo-elo'

/** Posição absoluta do elo na escada (Bronze III = 0 … Lendário = último). */
export const posicaoDoElo = ({ tier, divisao } = {}) => {
  const t = Math.max(0, ORDEM_ELOS.indexOf(tier))
  const d = divisao ? Math.max(0, DIVISOES.indexOf(divisao)) : DIVISOES.length - 1
  return t * DIVISOES.length + d
}

export const rotuloDoElo = ({ tier, divisao }) => [eloDe(tier).nome, divisao].filter(Boolean).join(' ')

/** Elo imediatamente abaixo (usado para rever a animação de promoção). `null` em Bronze III. */
export const eloAnterior = ({ tier, divisao }) => {
  const pos = posicaoDoElo({ tier, divisao })
  if (pos <= 0) return null
  const anterior = pos - 1
  const t = ORDEM_ELOS[Math.floor(anterior / DIVISOES.length)]
  const d = DIVISOES[anterior % DIVISOES.length]
  return { tier: t, divisao: d, rotulo: rotuloDoElo({ tier: t, divisao: d }) }
}

export const lerUltimoElo = () => {
  try {
    const bruto = window.localStorage.getItem(CHAVE_ULTIMO_ELO)
    return bruto ? JSON.parse(bruto) : null
  } catch {
    return null
  }
}

export const salvarUltimoElo = ({ tier, divisao, rotulo }) => {
  try {
    window.localStorage.setItem(CHAVE_ULTIMO_ELO, JSON.stringify({ tier, divisao, rotulo }))
  } catch {
    // sem storage (modo privado): só não anima na próxima visita
  }
}

/** Promoção desde a última visita: `{ de, para }` ou `null`. */
export const promocaoDesde = (anterior, atual) => {
  if (!anterior || !atual?.tier) return null
  return posicaoDoElo(atual) > posicaoDoElo(anterior) ? { de: anterior, para: atual } : null
}
