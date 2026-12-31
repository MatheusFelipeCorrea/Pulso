import { defineConfig } from '@playwright/test'

/**
 * Testes no navegador com o site já montado (`vite build`) e a API de mentira de `e2e/apoio.js`:
 * dados e relógio fixos, sem banco e sem internet. Assim a foto de hoje é igual à de amanhã.
 */
const porta = 4173

export default defineConfig({
  testDir: './e2e',
  snapshotPathTemplate: '{testDir}/fotos/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.005, animations: 'disabled', caret: 'hide' },
  },
  use: {
    baseURL: `http://localhost:${porta}`,
    browserName: 'chromium',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'telas', testIgnore: /desempenho/ },
    // por último e sozinho: dividir o processador com as outras telas estragaria a medida
    { name: 'velocidade', testMatch: /desempenho/, dependencies: ['telas'], fullyParallel: false },
  ],
  webServer: {
    command: `npm run build && node e2e/servidor.mjs ${porta}`,
    url: `http://localhost:${porta}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
