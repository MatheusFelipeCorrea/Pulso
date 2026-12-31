import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { comportamentoDaRolagem, useReducedMotion } from '@/design-system/hooks/useReducedMotion.js'
import { useThemeState } from '@/design-system/hooks/useTheme.js'

const original = window.matchMedia
const simular = (inicial) => {
  const ouvintes = new Set()
  const consulta = {
    matches: inicial,
    addEventListener: (_e, f) => ouvintes.add(f),
    removeEventListener: (_e, f) => ouvintes.delete(f),
  }
  window.matchMedia = vi.fn(() => consulta)
  return {
    ouvintes,
    mudar: (valor) =>
      act(() => {
        consulta.matches = valor
        ouvintes.forEach((f) => f({ matches: valor }))
      }),
  }
}

afterEach(() => {
  window.matchMedia = original
  window.localStorage.clear()
})

describe('useReducedMotion', () => {
  it('acompanha a opção do aparelho com o Pulso aberto e limpa ao sair', () => {
    const aparelho = simular(false)
    const { result, unmount } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(false)
    aparelho.mudar(true)
    expect(result.current).toBe(true)
    unmount()
    expect(aparelho.ouvintes.size).toBe(0)
  })

  it('rolagem por código deixa de ser suave', () => {
    simular(true)
    expect(comportamentoDaRolagem()).toBe('auto')
    simular(false)
    expect(comportamentoDaRolagem()).toBe('smooth')
  })

  it('não quebra em navegador sem matchMedia', () => {
    window.matchMedia = undefined
    expect(renderHook(() => useReducedMotion()).result.current).toBe(false)
  })
})

describe('tema', () => {
  it('segue o aparelho até a pessoa escolher', () => {
    const aparelho = simular(true)
    const { result } = renderHook(() => useThemeState())
    expect(result.current.theme).toBe('dark')
    act(() => result.current.setThemePreference('light'))
    expect(result.current.theme).toBe('light')
    aparelho.mudar(false)
    aparelho.mudar(true)
    expect(result.current.theme).toBe('light')
  })
})
