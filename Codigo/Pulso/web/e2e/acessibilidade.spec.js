import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { ABERTAS, LARGURAS, LOGADAS, TEMAS, abrir, preparar } from './apoio.js'

/** PULSO-TASK-341: nenhuma falha séria ou crítica em nenhuma tela, claro e escuro, computador e celular. */
const telas = [
  ...Object.entries(ABERTAS).map(([nome, rota]) => ({ nome, rota, logada: false })),
  ...Object.entries(LOGADAS).map(([nome, rota]) => ({ nome, rota, logada: true })),
]

for (const tema of TEMAS) {
  for (const largura of LARGURAS) {
    test.describe(`${tema}, ${largura}px`, () => {
      for (const { nome, rota, logada } of telas) {
        test(nome, async ({ page }) => {
          await preparar(page, { tema, largura, logada })
          await abrir(page, rota)
          const { violations } = await new AxeBuilder({ page }).analyze()
          const graves = violations
            .filter((v) => v.impact === 'serious' || v.impact === 'critical')
            .map(
              (v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join(' | ')}`
            )
          expect(graves).toEqual([])
          const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
          expect(sobra, 'a tela rola de lado').toBeLessThanOrEqual(0)
        })
      }
    })
  }
}
