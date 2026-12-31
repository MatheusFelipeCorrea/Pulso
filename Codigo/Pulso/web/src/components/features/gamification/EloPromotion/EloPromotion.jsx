import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { EloEmblem } from '../EloEmblem/EloEmblem.jsx'
import { corDoElo } from '@/utils/gamification/achievementTheme.js'
import { useReducedMotion } from '@/design-system/hooks/useReducedMotion.js'

const FAISCAS = 14

/**
 * Tela cheia de promoção de elo (estilo "subiu de elo" dos jogos): o brasão antigo treme e estoura num
 * clarão, o novo desce girando com raios e faíscas e o nome do elo aparece. Esc ou "Continuar" fecha.
 * `de`/`para` = `{ tier, divisao, rotulo }`.
 */
export function EloPromotion({ de, para, onClose }) {
  const reduzido = useReducedMotion()
  const botao = useRef(null)
  const { de: cor, para: brilho } = corDoElo(para.tier)
  const mudouDeTier = de && de.tier !== para.tier

  useEffect(() => {
    botao.current?.focus()
    const aoTeclar = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [onClose])

  return createPortal(
    <div
      className="ach-promo"
      role="dialog"
      aria-modal="true"
      aria-label="Promoção de elo"
      data-reduzido={reduzido || undefined}
      style={{ '--ach-promo-cor': cor, '--ach-promo-brilho': brilho }}
    >
      <div className="ach-promo__palco" aria-hidden="true">
        <span className="ach-promo__raios" />
        <span className="ach-promo__anel" />
        <span className="ach-promo__anel ach-promo__anel--2" />
        {de ? (
          <div className="ach-promo__antigo">
            <EloEmblem tier={de.tier} divisao={de.divisao} size="xl" />
          </div>
        ) : null}
        <span className="ach-promo__clarao" />
        <div className="ach-promo__novo">
          <EloEmblem tier={para.tier} divisao={para.divisao} size="xl" />
        </div>
        {Array.from({ length: FAISCAS }, (_, i) => (
          <span key={i} className="ach-promo__faisca" style={{ '--ach-angulo': `${(360 / FAISCAS) * i}deg` }} />
        ))}
      </div>

      <div className="ach-promo__texto">
        <p className="ach-promo__chamada">{mudouDeTier ? 'Novo elo!' : 'Promoção!'}</p>
        <h2 className="ach-promo__elo">{para.rotulo}</h2>
        {de ? <p className="ach-promo__de">Você subiu de {de.rotulo}</p> : null}
        <button ref={botao} type="button" className="ach-promo__botao" onClick={onClose}>
          Continuar
        </button>
      </div>
    </div>,
    document.body
  )
}
