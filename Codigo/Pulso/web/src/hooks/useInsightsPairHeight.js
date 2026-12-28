import { useLayoutEffect } from 'react'

const DESKTOP = '(min-width: 1001px)'

/** Nos pares do desktop, os dois cards ficam na altura do menor; o outro rola por dentro. */
export function useInsightsPairHeight(ativo, painel) {
  useLayoutEffect(() => {
    if (!ativo) return undefined
    const root = document.querySelector('.insights-page')
    if (!root) return undefined

    const cardsDe = (grid) => [...grid.children].filter((el) => el.classList.contains('insights-card'))

    const sync = () => {
      const desktop = window.matchMedia(DESKTOP).matches
      root.querySelectorAll('.insights-grid').forEach((grid) => {
        const cards = cardsDe(grid)
        cards.forEach((card) => {
          card.style.height = 'auto'
          card.style.alignSelf = 'start'
        })
        if (!desktop || cards.length < 2) {
          cards.forEach((card) => {
            card.style.height = ''
            card.style.alignSelf = ''
          })
          return
        }
        const alvo = Math.min(...cards.map((card) => card.offsetHeight))
        cards.forEach((card) => {
          card.style.alignSelf = ''
          card.style.height = `${alvo}px`
        })
      })
    }

    sync()
    const tardio = window.setTimeout(sync, 80)
    window.addEventListener('resize', sync)
    return () => {
      window.clearTimeout(tardio)
      window.removeEventListener('resize', sync)
      root.querySelectorAll('.insights-grid > .insights-card').forEach((card) => {
        card.style.height = ''
        card.style.alignSelf = ''
      })
    }
  }, [ativo, painel])
}
