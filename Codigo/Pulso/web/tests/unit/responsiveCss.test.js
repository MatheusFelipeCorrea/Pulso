import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src')
const ler = (arquivo) => readFileSync(join(SRC, arquivo), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

const regras = (css) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, seletores, corpo]) => ({
    seletores: seletores.split(',').map((s) => s.trim()),
    corpo: corpo.replace(/\s+/g, ' '),
  }))

const corpoDe = (lista, seletor) =>
  lista
    .filter((regra) => regra.seletores.includes(seletor))
    .map((regra) => regra.corpo)
    .join(' ')

const components = regras(ler('design-system/styles/components.css'))

describe('ajustes de layout responsivo', () => {
  it('impede que o embrulho do SegmentedControl encolha', () => {
    const corpo = corpoDe(components, '.ds-segmented > .ds-segmented__tooltip')
    expect(corpo).toContain('flex-shrink: 0')
    expect(corpo).toContain('min-width: auto')
  })
})
