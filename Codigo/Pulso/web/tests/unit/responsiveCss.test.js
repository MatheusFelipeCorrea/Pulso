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

const responsive = regras(ler('styles/responsive.css'))
const components = regras(ler('design-system/styles/components.css'))

describe('ajustes de layout responsivo', () => {
  it('ancora o seletor de mês do Dashboard na linha de ações', () => {
    expect(corpoDe(responsive, '.dashboard-flow-chart__actions')).toContain('position: relative')
    for (const seletor of [
      '.dashboard-flow-chart__month-bar',
      '.dashboard-flow-chart__month-picker',
      '.dashboard-flow-chart__month-picker > .relative',
    ]) {
      expect(corpoDe(responsive, seletor)).toContain('position: static')
    }
    expect(corpoDe(responsive, '.dashboard-flow-chart__month-picker .ds-picker-dropdown')).toContain(
      'width: min(336px, 100%)'
    )
  })

  it('aplica a área dos valores do orçamento ao embrulho', () => {
    expect(corpoDe(responsive, '.budget-category-row__amounts-wrap')).toContain('grid-area: amounts')
    expect(corpoDe(responsive, '.budget-category-row__amounts')).not.toContain('grid-area')
  })

  it('reserva a quinta coluna para o ícone de aporte concluído', () => {
    expect(corpoDe(responsive, '.group-contribution-modal__members li')).toContain(
      'grid-template-columns: auto auto minmax(0, 1fr) auto auto'
    )
  })

  it('leva o texto do detalhe da conquista para a própria linha', () => {
    expect(corpoDe(responsive, '.ach-detalhe__texto')).toContain('flex-basis: 100%')
  })

  it('impede que o embrulho do SegmentedControl encolha', () => {
    const corpo = corpoDe(components, '.ds-segmented > .ds-segmented__tooltip')
    expect(corpo).toContain('flex-shrink: 0')
    expect(corpo).toContain('min-width: auto')
  })
})
