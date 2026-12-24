import { describe, expect, it } from 'vitest'
import {
  diaMes,
  mensagemDeErro,
  mesDaUrl,
  mesMinimo,
  rotuloMes,
  somarMes,
  textoVariacao,
  varianteDoScore,
} from '@/utils/insightUtils.js'

// PULSO-FEAT-075/116: helpers da tela de Insights.
describe('insightUtils', () => {
  it('soma meses atravessando o ano', () => {
    expect(somarMes('2026-12', 1)).toBe('2027-01')
    expect(somarMes('2026-01', -1)).toBe('2025-12')
    expect(somarMes('2026-12', -12)).toBe('2025-12')
  })

  it('formata o rótulo do mês', () => {
    expect(rotuloMes('2026-03')).toBe('março de 2026')
  })

  it('limita a janela a 12 meses para trás', () => {
    expect(mesMinimo('2026-12')).toBe('2025-12')
  })

  it('aceita o mês da URL só se válido e dentro da janela', () => {
    const hoje = '2026-12'
    expect(mesDaUrl('2026-10', hoje)).toBe('2026-10')
    expect(mesDaUrl('2027-01', hoje)).toBe(hoje)
    expect(mesDaUrl('2024-01', hoje)).toBe(hoje)
    expect(mesDaUrl('2026-13', hoje)).toBe(hoje)
    expect(mesDaUrl('abc', hoje)).toBe(hoje)
    expect(mesDaUrl(null, hoje)).toBe(hoje)
  })

  it('formata dia/mês', () => {
    expect(diaMes('2026-12-05')).toBe('05/12')
    expect(diaMes(null)).toBe('')
  })

  it('classifica o score nas mesmas faixas do Dashboard', () => {
    expect(varianteDoScore(85)).toBe('success')
    expect(varianteDoScore(55)).toBe('warning')
    expect(varianteDoScore(20)).toBe('danger')
  })

  it('descreve a variação em relação ao mês anterior', () => {
    expect(textoVariacao(null)).toBeNull()
    expect(textoVariacao(0)).toBe('igual ao mês anterior')
    expect(textoVariacao(16)).toBe('16% a mais que no mês anterior')
    expect(textoVariacao(-35.6)).toBe('36% a menos que no mês anterior')
  })

  it('traduz o erro da API e o freio de requisições', () => {
    expect(mensagemDeErro({ response: { status: 429 } }, 'x')).toMatch(/Aguarde um minuto/)
    expect(mensagemDeErro({ response: { data: { message: 'Falhou' } } }, 'x')).toBe('Falhou')
    expect(mensagemDeErro(new Error('rede'), 'Padrão')).toBe('Padrão')
  })
})
