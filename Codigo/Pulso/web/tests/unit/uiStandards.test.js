import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Guarda do padrão visual do Pulso: fora do design system, controles de formulário e tooltips
 * usam os componentes do DS (InputText/InputSearch/Select/SegmentedControl/Tooltip/TruncatedText).
 */

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src')
const IGNORAR = [`design-system${sep}`]

const arquivosJsx = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const caminho = join(dir, entry.name)
    if (entry.isDirectory()) return arquivosJsx(caminho)
    return entry.name.endsWith('.jsx') ? [caminho] : []
  })

/** Tags de abertura de elementos HTML (minúsculos), respeitando `{...}` com `>` dentro. */
const tagsHtml = (codigo) => {
  const tags = []
  const re = /<([a-z][a-z0-9]*)\b/g
  let match
  while ((match = re.exec(codigo))) {
    let i = match.index + match[0].length
    let chaves = 0
    let aspas = null
    for (; i < codigo.length; i += 1) {
      const c = codigo[i]
      if (aspas) {
        if (c === aspas) aspas = null
      } else if (c === '"' || c === "'" || c === '`') {
        aspas = c
      } else if (c === '{') chaves += 1
      else if (c === '}') chaves -= 1
      else if (c === '>' && chaves === 0) break
    }
    const texto = codigo.slice(match.index, i + 1)
    const linha = codigo.slice(0, match.index).split('\n').length
    tags.push({ nome: match[1], texto, linha })
  }
  return tags
}

const semComentarios = (codigo) =>
  codigo.replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => m.replace(/[^\n]/g, ' ')).replace(/^\s*\/\/.*$/gm, '')

const INPUT_PERMITIDO = /type="(file|hidden)"|className="[^"]*\b(sr-only|ds-input-field|ds-input-inline)\b/

const analisar = (codigoBruto, rel) => {
  const encontradas = []
  for (const tag of tagsHtml(semComentarios(codigoBruto))) {
    const onde = `${rel}:${tag.linha}`
    if (tag.nome === 'select' || tag.nome === 'textarea') {
      encontradas.push(`${onde} <${tag.nome}> nativo — use Select/Textarea do design system`)
    } else if (tag.nome === 'input' && !INPUT_PERMITIDO.test(tag.texto)) {
      encontradas.push(`${onde} <input> sem padrão — use InputText/InputSearch/InputNumber ou .ds-input-field`)
    }
    if (/\stitle=/.test(tag.texto)) {
      encontradas.push(`${onde} title= nativo em <${tag.nome}> — use Tooltip ou TruncatedText`)
    }
  }
  return encontradas
}

const violacoes = () =>
  arquivosJsx(SRC).flatMap((arquivo) => {
    const rel = relative(SRC, arquivo)
    if (IGNORAR.some((p) => rel.startsWith(p))) return []
    return analisar(readFileSync(arquivo, 'utf8'), rel.split(sep).join('/'))
  })

describe('padrão visual do Pulso', () => {
  it('detecta controles crus e title nativo (inclusive com arrow functions nas props)', () => {
    const exemplo = [
      '<select value={x} onChange={(e) => set(e.target.value)}>',
      '<input type="search" onChange={(e) => x > 1 && set(e)} />',
      '<span className="a" title={nome}>{nome}</span>',
      '<Card title="ok" />',
      '<input type="radio" className="sr-only" />',
      '<input className="ds-input-field" />',
      '{/* <p title="comentado" /> */}',
    ].join('\n')
    expect(analisar(exemplo, 'x.jsx')).toEqual([
      'x.jsx:1 <select> nativo — use Select/Textarea do design system',
      'x.jsx:2 <input> sem padrão — use InputText/InputSearch/InputNumber ou .ds-input-field',
      'x.jsx:3 title= nativo em <span> — use Tooltip ou TruncatedText',
    ])
  })

  it('não usa select/textarea/input crus nem title nativo fora do design system', () => {
    expect(violacoes()).toEqual([])
  })
})
