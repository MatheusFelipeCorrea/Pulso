import { expect, test } from '@playwright/test'
import { abrir, preparar } from './apoio.js'

/** PULSO-TASK-341: as ações principais sem encostar no mouse. */
const focado = (page) =>
  page.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.getAttribute('aria-label'))

async function irAte(page, nome, limite = 60) {
  for (let i = 0; i < limite; i += 1) {
    await page.keyboard.press('Tab')
    if (nome.test((await focado(page)) ?? '')) return
  }
  throw new Error(`O Tab não chegou em ${nome}`)
}

test('pula o menu, abre a janela de transação, fecha e o foco volta', async ({ page }) => {
  await preparar(page)
  await abrir(page, '/transactions')
  await page.keyboard.press('Tab')
  expect(await focado(page)).toBe('Pular para o conteúdo')
  await page.keyboard.press('Enter')
  await irAte(page, /^Nova transação$/)
  await page.keyboard.press('Enter')
  const janela = page.getByRole('dialog')
  await expect(janela).toBeVisible()
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('[role="dialog"]')))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(janela).toBeHidden()
  expect(await focado(page)).toBe('Nova transação')
})

test('anda pelo menu e troca de tela', async ({ page }) => {
  await preparar(page)
  await abrir(page, '/dashboard')
  await irAte(page, /^Meus planos/)
  await page.keyboard.press('Enter')
  await irAte(page, /^Metas$/, 5)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/goals$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Metas')
})

test('menu da conta: setas andam, Esc fecha e devolve o foco', async ({ page }) => {
  await preparar(page)
  await abrir(page, '/dashboard')
  await irAte(page, /Menu de/)
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  expect(await focado(page)).toBe('Notificações')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toBeHidden()
  expect(await focado(page)).toMatch(/Menu de/)
})

test('calendário: setas mudam o dia', async ({ page }) => {
  await preparar(page)
  await abrir(page, '/calendar')
  const dia = page.locator('.cal-dia[aria-pressed="true"]')
  await dia.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.cal-dia:focus')).toHaveAttribute('data-dia', '2026-12-30')
})

test('entrar: preencher e enviar só com o teclado', async ({ page }) => {
  await preparar(page, { logada: false })
  await abrir(page, '/login')
  await page.getByLabel(/email/i).focus()
  await page.keyboard.type('bruna@exemplo.com')
  await page.keyboard.press('Tab')
  await page.keyboard.type('Exemplo@123')
  const pedido = page.waitForRequest((r) => r.method() === 'POST' && r.url().includes('/auth/login'))
  await page.keyboard.press('Enter')
  expect((await pedido).postDataJSON()).toMatchObject({ email: 'bruna@exemplo.com' })
})
