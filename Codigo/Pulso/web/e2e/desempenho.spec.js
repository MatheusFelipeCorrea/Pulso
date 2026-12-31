import { gzipSync } from 'node:zlib'
import { expect, test } from '@playwright/test'
import { preparar } from './apoio.js'

/**
 * PULSO-TASK-343.
 * Pacote inicial: o que o `index.html` manda baixar em qualquer endereço. Total: isso mais o código da tela aberta.
 */
const INICIAL_KB = 250
const TOTAL_KB = 300
// as máquinas do CI variam de velocidade: lá o tempo só pega piora grande, e o peso é que manda
const LIMITE_MS = process.env.CI ? 4500 : 2500

const kb = (bytes) => Math.round(bytes / 1024)
const somar = (itens) => itens.reduce((soma, item) => soma + item.peso, 0)

for (const [nome, rota, logada] of [
  ['homepage', '/', false],
  ['entrar', '/login', false],
  ['painel', '/dashboard', true],
]) {
  test(`${nome}: peso e tempo`, async ({ page, request }) => {
    const html = await (await request.get(rota)).text()
    await preparar(page, { largura: 390, logada })
    const cliente = await page.context().newCDPSession(page)
    // 4G comum (9 Mbps, 170 ms, a medida do WebPageTest) e processador quatro vezes mais fraco que o desta máquina
    await cliente.send('Network.enable')
    await cliente.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 170,
      downloadThroughput: (9 * 1024 * 1024) / 8,
      uploadThroughput: (9 * 1024 * 1024) / 8,
    })
    await cliente.send('Emulation.setCPUThrottlingRate', { rate: 4 })

    const pedidos = []
    page.on('response', (r) => {
      const { pathname } = new URL(r.url())
      if (!/\.(js|css)$/.test(pathname)) return
      pedidos.push(r.body().then((corpo) => ({ peso: gzipSync(corpo).length, inicial: html.includes(pathname) })))
    })
    const inicio = Date.now()
    await page.goto(rota, { waitUntil: 'commit' })
    await page.locator('h1').first().waitFor()
    const tempo = Date.now() - inicio
    await page.waitForLoadState('networkidle')

    const arquivos = await Promise.all(pedidos)
    const inicial = kb(somar(arquivos.filter((a) => a.inicial)))
    const total = kb(somar(arquivos))
    const medida = `${tempo} ms, inicial ${inicial} KB, total ${total} KB`
    test.info().annotations.push({ type: 'medida', description: medida })
    expect(inicial, medida).toBeGreaterThan(50)
    expect(inicial, medida).toBeLessThanOrEqual(INICIAL_KB)
    expect(total, medida).toBeLessThanOrEqual(TOTAL_KB)
    expect(tempo, medida).toBeLessThanOrEqual(LIMITE_MS)
  })
}
