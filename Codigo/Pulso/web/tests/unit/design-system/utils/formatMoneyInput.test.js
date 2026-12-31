import { describe, expect, it } from 'vitest'

import { digitsToNumber, formatMoneyMask, parseMoneyText } from '@/design-system/utils/formatMoneyInput.js'

describe('design-system/utils/formatMoneyInput', () => {
  it('formata valores monetários com 2 casas', () => {
    expect(formatMoneyMask(1234.5)).toBe('1.234,50')
    expect(formatMoneyMask(NaN)).toBe('0,00')
  })

  it('converte dígitos em número decimal', () => {
    expect(digitsToNumber('12345')).toBe(123.45)
    expect(digitsToNumber('R$ 9,90')).toBe(9.9)
    expect(digitsToNumber('')).toBe(0)
  })

  it('para no maior valor aceito', () => {
    expect(digitsToNumber('99999999999')).toBe(999999999.99)
    expect(digitsToNumber('999999999991')).toBe(999999999.99)
  })

  it.each([
    ['R$ 1.234,56', 1234.56],
    ['1234,5', 1234.5],
    ['1,234.56', 1234.56],
    ['1234', 1234],
    ['1.234', 1234],
    ['12.5', 12.5],
    ['1.234.567,89', 1234567.89],
    ['  0,05 ', 0.05],
  ])('lê o valor colado %s', (texto, valor) => {
    expect(parseMoneyText(texto)).toBe(valor)
  })

  it('não inventa valor ao colar texto sem número ou grande demais', () => {
    expect(parseMoneyText('almoço')).toBeNull()
    expect(parseMoneyText('R$')).toBeNull()
    expect(parseMoneyText('1234567890')).toBeNull()
  })
})
