import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import * as Desenhos from '@/components/illustrations/desenhos/index.js'
import { CENAS, GRUPOS_DE_CENA } from '@/components/illustrations/cenas/catalogo.js'
import { buscarCena, escolherCena } from '@/components/illustrations/cenas.js'

const SRC = join(__dirname, '../../../../src')
const jsx = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? jsx(join(dir, e.name)) : e.name.endsWith('.jsx') ? [join(dir, e.name)] : []
  )

describe('desenhos', () => {
  it('todos desenham algo e somem para o leitor de tela', () => {
    expect(Object.keys(Desenhos)).toHaveLength(51)
    for (const [nome, Desenho] of Object.entries(Desenhos)) {
      const { container, unmount } = render(<Desenho />)
      expect(container.firstChild.children.length, nome).toBeGreaterThan(1)
      expect(container.firstChild, nome).toHaveAttribute('aria-hidden', 'true')
      unmount()
    }
  })

  it('com título, vira imagem com nome', () => {
    render(<Desenhos.Trofeu titulo="Meta batida" />)
    expect(screen.getByRole('img', { name: 'Meta batida' })).toBeInTheDocument()
  })
})

describe('cenas', () => {
  it('o catálogo e os arquivos batem', async () => {
    expect(new Set(CENAS.map((c) => c.id)).size).toBe(CENAS.length)
    for (const cena of CENAS) {
      expect(GRUPOS_DE_CENA[cena.grupo], cena.id).toBeTruthy()
      expect((await buscarCena(cena.id)).camadas.length, cena.id).toBeGreaterThan(1)
    }
  })

  it.each([
    ['Viagem para o Chile', undefined, 'andes'],
    ['Férias em Gramado', ['br', 'mu', 'na'], 'gramado'],
    ['Rio de Janeiro com a galera', undefined, 'cristo'],
    ['Notebook novo', undefined, 'notebook'],
    ['xpto', undefined, null],
    ['', undefined, null],
  ])('sugere a cena de "%s"', (nome, grupos, id) => {
    expect(escolherCena(nome, grupos)).toBe(id)
  })

  it('id desconhecido cai numa cena padrão', async () => {
    const { container } = render(<Cena id="nao-existe" />)
    await waitFor(() => expect(container.querySelectorAll('path').length).toBeGreaterThan(1))
  })
})

describe('Pulsinho', () => {
  it('humor desconhecido vira feliz', () => {
    const { container } = render(<Pulsinho humor="bravo" />)
    expect(container.firstChild).toHaveClass('pulsinho--feliz')
  })
})

describe('janelas', () => {
  it('toda janela tem capa', () => {
    const sem = jsx(SRC)
      .filter((f) => !f.includes('design-system') && /<Modal\b/.test(readFileSync(f, 'utf8')))
      .filter((f) => !/\bcapa=\{/.test(readFileSync(f, 'utf8')))
    expect(sem).toEqual([])
  })
})
