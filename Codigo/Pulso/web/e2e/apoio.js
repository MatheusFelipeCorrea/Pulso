import { readFileSync } from 'node:fs'

/** Respostas gravadas da conta de exemplo. Nomes e emails são fictícios. */
const { viagem, grupo, respostas } = JSON.parse(readFileSync(new URL('./dados/conta.json', import.meta.url), 'utf8'))

export const AGORA = new Date('2026-12-31T12:00:00-03:00')
export const LARGURAS = [1440, 390]
export const TEMAS = ['claro', 'escuro']

export const ABERTAS = {
  inicio: '/',
  entrar: '/login',
  'criar-conta': '/register',
  'esqueci-a-senha': '/forgot-password',
  termos: '/termos',
  privacidade: '/privacidade',
  'nao-achei': '/essa-pagina-nao-existe',
}

export const LOGADAS = {
  painel: '/dashboard',
  transacoes: '/transactions',
  calendario: '/calendar',
  'vale-transporte': '/transport-voucher',
  orcamento: '/budget',
  relatorios: '/reports',
  insights: '/insights',
  metas: '/goals',
  compras: '/purchase-planning',
  viagens: '/trips',
  viagem: `/trips/${viagem}`,
  dividir: '/expense-split',
  dividas: '/debts',
  grupos: '/groups',
  'grupo-dinheiro': `/groups/${grupo}`,
  'grupo-viagem': `/groups/${grupo}?parte=viagem`,
  'grupo-pessoas': `/groups/${grupo}?parte=pessoas`,
  'grupo-conversa': `/groups/${grupo}?parte=conversa`,
  notificacoes: '/notifications',
  configuracoes: '/settings',
  seguranca: '/settings/seguranca',
  avisos: '/settings/notificacoes',
  receitas: '/settings/receitas',
  modulos: '/settings/modulos',
  aparencia: '/settings/aparencia',
  jogo: '/settings/gamificacao',
  conexoes: '/settings/integracoes',
  'meus-dados': '/settings/dados',
  ajuda: '/settings/ajuda',
  perfil: '/profile',
  gamificacao: '/achievements',
  conquistas: '/achievements?parte=conquistas',
  ranking: '/achievements?parte=ranking',
  assistente: '/chatbot',
}

const chave = (url) => {
  const { pathname, searchParams } = new URL(url)
  const busca = [...searchParams].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`)
  return pathname + (busca.length ? `?${busca.join('&')}` : '')
}

const responder = (route, logada) => {
  const url = route.request().url()
  if (!logada) return route.fulfill({ status: 401, json: { status: 'error', message: 'Entre de novo' } })
  if (route.request().method() !== 'GET') return route.fulfill({ status: 200, json: {} })
  const { pathname } = new URL(url)
  // filtro que não foi gravado devolve a resposta do mesmo endereço, para a tela ter o que mostrar
  const achada = respostas[chave(url)] ?? Object.entries(respostas).find(([k]) => k.split('?')[0] === pathname)?.[1]
  if (!achada)
    return route.fulfill({ status: 404, json: { status: 'error', message: `Sem resposta gravada: ${pathname}` } })
  return route.fulfill({ status: 200, json: achada.corpo, headers: achada.cabecalhos })
}

/** Deixa a página pronta: tema, relógio parado, API de mentira e nada de fora. */
export async function preparar(page, { tema = 'claro', largura = 1440, logada = true } = {}) {
  await page.setViewportSize({ width: largura, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: tema === 'escuro' ? 'dark' : 'light' })
  await page.clock.setFixedTime(AGORA)
  await page.addInitScript(
    ([modo, entrou]) => {
      localStorage.setItem('ds-theme-preference', JSON.stringify(modo))
      if (entrou) localStorage.setItem('pulso:session-hint', '1')
    },
    [tema === 'escuro' ? 'dark' : 'light', logada]
  )
  await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort())
  await page.route('**/api/**', (route) => responder(route, logada))
}

export async function abrir(page, rota) {
  await page.goto(rota)
  await page.locator('h1').first().waitFor()
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.fonts.ready)
}
