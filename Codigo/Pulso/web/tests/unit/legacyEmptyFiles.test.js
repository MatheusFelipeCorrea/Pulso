import { readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// PULSO-TASK-229 (TST-04), ampliado na PULSO-FEAT-259: nenhum arquivo de 0 bytes no código do site.
const SRC = resolve('src')

const listarArquivos = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const caminho = join(dir, entry.name)
    return entry.isDirectory() ? listarArquivos(caminho) : [caminho]
  })

describe('arquivos vazios', () => {
  it('não existem', () => {
    expect(
      listarArquivos(SRC)
        .filter((arquivo) => statSync(arquivo).size === 0)
        .map((arquivo) => relative(SRC, arquivo))
    ).toEqual([])
  })
})
