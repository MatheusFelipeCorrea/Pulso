import { expect, test } from '@playwright/test'
import { ABERTAS, LARGURAS, LOGADAS, TEMAS, abrir, preparar } from './apoio.js'

/**
 * PULSO-TASK-342: foto de cada tela, em cada tema e largura, comparada com a de referência.
 * Mudou de propósito? `npm run fotos` refaz as referências; confira o que mudou antes do commit.
 */
const telas = [
  ...Object.entries(ABERTAS).map(([nome, rota]) => ({ nome, rota, logada: false })),
  ...Object.entries(LOGADAS).map(([nome, rota]) => ({ nome, rota, logada: true })),
]

for (const tema of TEMAS) {
  for (const largura of LARGURAS) {
    for (const { nome, rota, logada } of telas) {
      test(`${nome}, ${tema}, ${largura}px`, async ({ page }) => {
        await preparar(page, { tema, largura, logada })
        await abrir(page, rota)
        await expect(page).toHaveScreenshot(`${nome}-${tema}-${largura}.png`)
      })
    }
  }
}
