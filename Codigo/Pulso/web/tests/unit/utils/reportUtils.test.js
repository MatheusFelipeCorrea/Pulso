import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  filtroFromSearchParams,
  filtroParaParams,
  formatDiaMes,
  formatEixoMoeda,
  formatPercentual,
  linkTransacoesDoPeriodo,
  rotuloFiltro,
  serieAtravessaAnos,
  somarMeses,
  tomVariacao,
} from '@/utils/reportUtils.js'

// PULSO-TASK-248: utilitários da tela de relatórios (PULSO-FEAT-101).
describe('reportUtils', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 23, 12, 0, 0))
  })
  afterEach(() => vi.useRealTimers())

  describe('filtroFromSearchParams', () => {
    it('sem parâmetros usa o mês atual', () => {
      expect(filtroFromSearchParams(new URLSearchParams(''))).toEqual({ periodo: 'mes', mes: '2026-12', ano: '2026' })
    })

    it('lê período, mês e ano válidos da URL', () => {
      const filtro = filtroFromSearchParams(new URLSearchParams('periodo=6m&mes=2026-03&ano=2025'))
      expect(filtro).toEqual({ periodo: '6m', mes: '2026-03', ano: '2025' })
    })

    it('ignora valores inválidos e volta ao padrão', () => {
      const filtro = filtroFromSearchParams(new URLSearchParams('periodo=semana&mes=2026-13&ano=abc'))
      expect(filtro).toEqual({ periodo: 'mes', mes: '2026-12', ano: '2026' })
    })
  })

  describe('filtroParaParams', () => {
    it('envia só o ano quando o período é "ano"', () => {
      expect(filtroParaParams({ periodo: 'ano', mes: '2026-03', ano: '2025' })).toEqual({ periodo: 'ano', ano: '2025' })
    })

    it('envia só o mês nos demais períodos', () => {
      expect(filtroParaParams({ periodo: '3m', mes: '2026-03', ano: '2025' })).toEqual({ periodo: '3m', mes: '2026-03' })
    })
  })

  it('somarMeses atravessa a virada de ano nos dois sentidos', () => {
    expect(somarMeses('2026-12', 1)).toBe('2027-01')
    expect(somarMeses('2026-01', -1)).toBe('2025-12')
    expect(somarMeses('2026-05', -17)).toBe('2024-12')
  })

  describe('rotuloFiltro', () => {
    it('mês específico', () => {
      expect(rotuloFiltro({ periodo: 'mes', mes: '2026-12', ano: '2026' })).toBe('Dezembro 2026')
    })

    it('intervalo dentro do mesmo ano', () => {
      expect(rotuloFiltro({ periodo: '3m', mes: '2026-12', ano: '2026' })).toBe('Out – Dez 2026')
    })

    it('intervalo que atravessa anos mostra os dois anos', () => {
      expect(rotuloFiltro({ periodo: '6m', mes: '2026-02', ano: '2026' })).toBe('Set 2025 – Fev 2026')
    })

    it('ano inteiro', () => {
      expect(rotuloFiltro({ periodo: 'ano', mes: '2026-12', ano: '2025' })).toBe('2025')
    })
  })

  describe('tomVariacao', () => {
    it('receita ou saldo subindo é positivo', () => {
      expect(tomVariacao(10)).toBe('positivo')
      expect(tomVariacao(-10)).toBe('negativo')
    })

    it('despesa subindo é negativa (tom inverso)', () => {
      expect(tomVariacao(10, { inverso: true })).toBe('negativo')
      expect(tomVariacao(-10, { inverso: true })).toBe('positivo')
    })

    it('sem variação ou sem base é neutro', () => {
      expect(tomVariacao(0)).toBe('neutro')
      expect(tomVariacao(null)).toBe('neutro')
    })
  })

  it('formatPercentual aplica sinal só quando pedido', () => {
    expect(formatPercentual(12.5)).toBe('12,5%')
    expect(formatPercentual(12.5, { sinal: true })).toBe('+12,5%')
    expect(formatPercentual(-3, { sinal: true })).toBe('−3%')
    expect(formatPercentual(null)).toBe('—')
  })

  it('formatEixoMoeda abrevia milhares', () => {
    expect(formatEixoMoeda(800)).toBe('R$\u00A0800')
    expect(formatEixoMoeda(1500)).toBe('R$\u00A01,5k')
    expect(formatEixoMoeda(-2000)).toBe('−R$\u00A02k')
  })

  it('formatDiaMes converte a data ISO em dd/mm', () => {
    expect(formatDiaMes('2026-12-05')).toBe('05/12')
    expect(formatDiaMes(null)).toBe('—')
  })

  it('serieAtravessaAnos detecta séries com mais de um ano', () => {
    expect(serieAtravessaAnos([{ mes: '2026-01' }, { mes: '2026-02' }])).toBe(false)
    expect(serieAtravessaAnos([{ mes: '2025-12' }, { mes: '2026-01' }])).toBe(true)
  })

  describe('linkTransacoesDoPeriodo', () => {
    it('abre as despesas do período em /transactions', () => {
      expect(linkTransacoesDoPeriodo({ inicio: '2026-12-01', fim: '2026-12-31' })).toBe(
        '/transactions?tipo=DESPESA&inicio=2026-12-01&fim=2026-12-31'
      )
    })

    it('sem período cai na lista completa', () => {
      expect(linkTransacoesDoPeriodo(undefined)).toBe('/transactions')
    })
  })
})
