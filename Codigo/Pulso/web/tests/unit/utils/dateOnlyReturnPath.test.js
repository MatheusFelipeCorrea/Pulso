import { beforeEach, describe, expect, it } from 'vitest'
import { parseDateOnly, toDateOnly } from '@/utils/dateOnly.js'
import { clearReturnPath, peekReturnPath, saveReturnPath } from '@/utils/returnPath.js'

describe('dateOnly', () => {
  it('mantém o dia de uma data sem hora, sem converter de UTC', () => {
    expect(parseDateOnly('2026-12-25T00:00:00.000Z').getDate()).toBe(25)
  })

  it('formata o dia local mesmo tarde da noite', () => {
    expect(toDateOnly(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31')
  })
})

describe('returnPath', () => {
  beforeEach(() => clearReturnPath())

  it('guarda um caminho interno', () => {
    saveReturnPath('/groups/join/PULSO-AB12CD34')
    expect(peekReturnPath()).toBe('/groups/join/PULSO-AB12CD34')
  })

  it.each(['//evil.example', '/\\evil.example', 'https://evil.example', '/login'])('ignora %s', (path) => {
    saveReturnPath(path)
    expect(peekReturnPath()).toBeNull()
  })
})
