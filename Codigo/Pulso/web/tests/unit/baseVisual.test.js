import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import coresLegadas from './coresLegadas.json'

/** Guarda da base visual do redesign (PULSO-FEAT-257): cores, contraste, letra e movimento. */

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SRC = join(WEB, 'src')
const ler = (caminho) => readFileSync(join(WEB, caminho), 'utf8').replace(/\r\n/g, '\n')
const semComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))

const arquivos = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const caminho = join(dir, e.name)
    if (e.isDirectory()) return arquivos(caminho)
    return /\.(css|jsx?)$/.test(e.name) ? [relative(SRC, caminho).split(sep).join('/')] : []
  })

const tokens = semComentarios(ler('src/design-system/styles/tokens.css'))
const variaveis = (bloco) =>
  Object.fromEntries([...bloco.matchAll(/--ds-([\w-]+):\s*([^;]+);/g)].map(([, nome, valor]) => [nome, valor.trim()]))
const claro = variaveis(tokens.slice(0, tokens.indexOf('.dark {')))
const escuro = { ...claro, ...variaveis(tokens.slice(tokens.indexOf('.dark {'))) }

const resolver = (tema, nome) => {
  const valor = tema[nome]
  const apelido = valor?.match(/^var\(--ds-([\w-]+)\)$/)
  return apelido ? resolver(tema, apelido[1]) : valor
}
const canais = (hex) => {
  const h = hex.replace('#', '')
  const cheio = h.length === 3 ? [...h].map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(cheio.slice(i, i + 2), 16))
}
const luz = (rgb) => {
  const [r, g, b] = rgb.map((c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contraste = (a, b) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
const misturar = (cor, fundo, parte) => cor.map((c, i) => c * parte + fundo[i] * (1 - parte))

const MODULOS = ['roxo', 'laranja', 'verde', 'azul', 'rosa', 'ciano', 'ambar', 'indigo', 'vermelho', 'cinza']

describe('cores do protótipo', () => {
  it('tem os valores aprovados nos dois temas', () => {
    const pegar = (tema) =>
      ['color-background', 'color-card-bg', 'color-text', 'color-text-secondary', 'color-border', 'color-track', 'color-primary', 'color-primary-soft', 'color-success', 'color-warning', 'color-danger', 'color-hero'].map((n) => resolver(tema, n))
    expect(pegar(claro)).toEqual(['#F4F4F5', '#FFFFFF', '#18181B', '#63636C', '#E4E4E7', '#ECECF0', '#6D28D9', '#EDE9FE', '#047857', '#B45309', '#C92A2A', '#5B21B6'])
    expect(pegar(escuro)).toEqual(['#09090B', '#18181B', '#FAFAFA', '#A1A1AA', '#27272A', '#2E2E33', '#A78BFA', '#2A2140', '#34D399', '#FBBF24', '#F87171', '#3B1A86'])
  })

  it('tem as 10 cores de módulo, com versão de fundo cheio', () => {
    for (const cor of MODULOS) {
      expect(claro[`mod-${cor}`], cor).toMatch(/^#/)
      expect(escuro[`mod-${cor}`], cor).not.toBe(claro[`mod-${cor}`])
      expect(escuro[`mod-${cor}-solid`], cor).toBe(claro[`mod-${cor}-solid`])
    }
  })

  it.each([['claro', claro], ['escuro', escuro]])('texto com contraste de 4,5:1 no tema %s', (_nome, tema) => {
    const cor = (n) => canais(resolver(tema, n))
    const textos = ['color-text', 'color-text-secondary', 'color-placeholder', 'color-primary', 'color-success', 'color-warning', 'color-danger', 'color-info', 'color-cyan', 'color-orange']
    const fundos = ['color-background', 'color-card-bg', 'color-surface', 'color-hover', 'color-input-bg', 'color-modal-bg']
    const fracos = textos.flatMap((t) =>
      fundos.filter((f) => contraste(cor(t), cor(f)) < 4.5).map((f) => `${t} em ${f}: ${contraste(cor(t), cor(f)).toFixed(2)}`)
    )
    const cheios = ['color-button-primary', 'color-button-primary-hover', 'color-success-solid', 'color-success-solid-hover', 'color-danger-solid', 'color-danger-solid-hover', 'color-hero', ...MODULOS.map((m) => `mod-${m}-solid`)]
    for (const f of cheios) {
      const c = contraste(cor('color-on-solid'), cor(f))
      if (c < 4.5) fracos.push(`branco em ${f}: ${c.toFixed(2)}`)
    }
    const tinta = parseFloat(tema['mod-tint']) / 100
    for (const m of MODULOS) {
      const c = contraste(cor(`mod-${m}`), misturar(cor(`mod-${m}`), cor('color-card-bg'), tinta))
      if (c < 4.5) fracos.push(`mod-${m} no próprio fundo suave: ${c.toFixed(2)}`)
    }
    if (contraste(cor('color-primary'), cor('color-primary-soft')) < 4.5) fracos.push('primary em primary-soft')
    expect(fracos).toEqual([])
  })
})

describe('cor escrita à mão', () => {
  const IGNORAR = ['design-system/styles/tokens.css', 'styles/globals.css']
  const contar = (arquivo) => (semComentarios(ler(`src/${arquivo}`)).match(/#[0-9a-fA-F]{3,8}\b(?![\w-])/g) || []).length

  it('não existe no design system', () => {
    const achados = arquivos(SRC).filter((a) => a.startsWith('design-system/') && !IGNORAR.includes(a) && contar(a) > 0)
    expect(achados).toEqual([])
  })

  // desenho é arte: a cor faz parte dele e é igual nos dois temas
  const DESENHOS = 'components/illustrations/'

  it('só diminui nas telas que ainda não foram redesenhadas', () => {
    const cresceram = arquivos(SRC)
      .filter((a) => !a.startsWith('design-system/') && !a.startsWith(DESENHOS) && !IGNORAR.includes(a))
      .map((a) => ({ a, agora: contar(a), teto: coresLegadas[a] ?? 0 }))
      .filter(({ agora, teto }) => agora > teto)
      .map(({ a, agora, teto }) => `${a}: ${agora} cores à mão (limite ${teto}). Use uma variável --ds-*`)
    expect(cresceram).toEqual([])
  })
})

describe('letra', () => {
  // miniaturas desenhadas: são ilustração, não texto para ler
  const MINIATURAS = ['styles/landing.css']
  const PERMITIDO = /^(var\(--ds-font-size-[\w]+\)|inherit|0|[\d.]+em|clamp\(var\(--ds-font-size-\w+\),[^;]*, var\(--ds-font-size-\w+\)\))( !important)?$/

  it('usa só a escala de 13 a 58', () => {
    const degraus = Object.entries(claro).filter(([n]) => /^font-size-\d\d$/.test(n)).map(([, v]) => parseInt(v, 10))
    expect(degraus).toEqual([13, 14, 15, 16, 18, 21, 26, 34, 46, 58])

    const fora = []
    for (const arquivo of arquivos(SRC)) {
      if (MINIATURAS.includes(arquivo) || arquivo.endsWith('tokens.css') || arquivo.includes('reportPdf')) continue
      const linhas = semComentarios(ler(`src/${arquivo}`)).split('\n')
      let seletor = ''
      linhas.forEach((linha, i) => {
        if (linha.includes('{')) seletor = linha
        const css = linha.match(/^\s*font-size:\s*([^;]+);/)
        if (css && !PERMITIDO.test(css[1].trim()) && !seletor.includes('illus')) fora.push(`${arquivo}:${i + 1} ${css[1]}`)
        if (/\btext-\[[\d.]+(px|rem)\]/.test(linha)) fora.push(`${arquivo}:${i + 1} ${linha.trim()}`)
      })
    }
    expect(fora).toEqual([])
  })

  it('serve as fontes pelo próprio site e alinha os números', () => {
    expect(ler('index.html')).not.toMatch(/fonts\.(googleapis|gstatic)/)
    expect(ler('src/main.jsx')).toContain("@fontsource-variable/funnel-sans")
    expect(ler('src/design-system/styles/base.css')).toMatch(/body \{[^}]*font-variant-numeric: tabular-nums/)
  })
})

describe('movimento', () => {
  it('tem três durações e duas curvas', () => {
    expect([claro['duration-fast'], claro['duration-base'], claro['duration-slow']]).toEqual(['200ms', '320ms', '420ms'])
    expect(claro['ease-out']).toBe('cubic-bezier(0.23, 1, 0.32, 1)')
    expect(claro['ease-move']).toBe('cubic-bezier(0.32, 0.72, 0, 1)')
  })

  it('não junta duas curvas na mesma animação (o navegador descarta a regra inteira)', () => {
    const ruins = arquivos(SRC)
      .filter((a) => a.endsWith('.css'))
      .flatMap((a) =>
        [...semComentarios(ler(`src/${a}`)).matchAll(/(?:animation|transition)(-duration)?:\s*([^;]+);/g)]
          .filter(([, duracao, valor]) =>
            duracao ? /--ds-transition/.test(valor) : valor.split(/,(?![^(]*\))/).some((v) => /--ds-transition/.test(v) && /\bease\b|linear|cubic-bezier/.test(v))
          )
          .map(([regra]) => `${a}: ${regra}`)
      )
    const classes = arquivos(SRC).filter((a) => a.endsWith('.jsx') && /(animate|duration)-\[[^\]]*--ds-transition/.test(ler(`src/${a}`)))
    expect([...ruins, ...classes]).toEqual([])
  })

  it('rolagem feita por código respeita quem pediu menos movimento', () => {
    const fixas = arquivos(SRC).filter((a) => /behavior:\s*'smooth'/.test(ler(`src/${a}`)))
    expect(fixas).toEqual([])
  })
})
