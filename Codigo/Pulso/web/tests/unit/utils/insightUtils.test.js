import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  diaMes,
  faixaDoScore,
  fraseDaRenda,
  leituraDoMes,
  mensagemDeErro,
  mesAtual,
  mesDaUrl,
  mesMinimo,
  percentualDaRenda,
  rendaDoPainel,
  rotuloMes,
  somarMes,
  textoVariacao,
  varianteDoScore,
} from '@/utils/insightUtils.js'

// PULSO-FEAT-075/116: helpers da tela de Insights.
describe('insightUtils', () => {
  afterEach(() => vi.useRealTimers())

  it('calcula o mês atual no fuso de São Paulo', () => {
    // 01:00 UTC de 1º de janeiro ainda é 31 de dezembro em São Paulo.
    const virada = new Date('2027-01-01T01:00:00.000Z')
    expect(mesAtual(virada)).toBe('2026-12')
    expect(mesAtual(new Date('2027-01-01T03:00:00.000Z'))).toBe('2027-01')

    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(virada)
    expect(mesDaUrl(null)).toBe('2026-12')
    expect(mesDaUrl('2027-01')).toBe('2026-12')
    expect(mesMinimo()).toBe('2025-12')
  })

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

    expect(varianteDoScore(81)).toBe('success')
    expect(varianteDoScore(80)).toBe('good')
    expect(varianteDoScore(61)).toBe('good')
    expect(varianteDoScore(60)).toBe('warning')
    expect(varianteDoScore(41)).toBe('warning')
    expect(varianteDoScore(40)).toBe('danger')

    expect(faixaDoScore(81)).toMatchObject({ rotulo: 'Excelente', cor: 'var(--ds-color-success)' })
    expect(faixaDoScore(61)).toMatchObject({ rotulo: 'Bom', cor: 'var(--ds-color-success)' })
    expect(faixaDoScore(41)).toMatchObject({ rotulo: 'Regular', cor: 'var(--ds-color-warning)' })
    expect(faixaDoScore(40)).toMatchObject({ rotulo: 'Atenção', cor: 'var(--ds-color-danger)' })
  })

  it('descreve a variação em relação ao mês anterior', () => {
    expect(textoVariacao(null)).toBeNull()
    expect(textoVariacao(0)).toBe('igual ao mês anterior')
    expect(textoVariacao(16)).toBe('16% a mais que no mês anterior')
    expect(textoVariacao(-35.6)).toBe('35,6% a menos que no mês anterior')
  })

  it('usa a renda do painel e cai nas receitas quando o recorte antigo não veio', () => {
    expect(rendaDoPainel({ renda: { referencia: 4000, fonte: 'receitas', gastoSobreRenda: 80 } })).toMatchObject({
      valor: 4000,
      gastoSobreRenda: 80,
    })
    expect(rendaDoPainel({ resumo: { receitas: 2000, despesas: 1000 } })).toMatchObject({
      valor: 2000,
      gastoSobreRenda: 50,
    })
    expect(percentualDaRenda(500, 2000)).toBe(25)
  })

  it('explica o mês em relação à renda', () => {
    expect(fraseDaRenda({ renda: 4170.8, despesas: 8681.45, saldo: -4510.65 })).toMatch(/saíram R\$ 208/)
    expect(fraseDaRenda({ renda: 0, despesas: 10, saldo: -10 })).toMatch(/Ainda não há renda/)
  })

  it('compara os gastos com a renda planejada mesmo com saldo negativo', () => {
    const frase = fraseDaRenda({ renda: 5000, despesas: 500, saldo: -500 })
    expect(frase).toMatch(/R\$ 10 foram para gastos/)
    expect(frase).not.toMatch(/passaram da renda/)
    expect(fraseDaRenda({ renda: 5000, despesas: 5000 })).not.toMatch(/passaram da renda/)
  })

  it('aponta como primeiro passo a primeira sugestão pendente', () => {
    const painel = {
      resumo: { texto: 'O mês pede cautela.' },
      sugestoes: [
        { titulo: 'Crie um limite', status: 'APLICADA' },
        { titulo: 'Revise Lazer', status: 'DISPENSADA' },
        { titulo: 'Guarde na reserva', status: 'PENDENTE' },
      ],
    }
    expect(leituraDoMes(painel)).toBe('O mês pede cautela. O primeiro passo: guarde na reserva.')
    expect(leituraDoMes({ ...painel, sugestoes: painel.sugestoes.slice(0, 2) })).toBe('O mês pede cautela.')
  })

  it('encurta a leitura e não repete os totais do topo', () => {
    const painel = {
      resumo: {
        texto:
          'Até agora, suas despesas somam R$ 8.681,45, superando suas receitas de R$ 4.170,80. O saldo atual está negativo em R$ 4.510,65. As despesas estão menores que no mês passado, mas ainda exigem cautela.',
        variacaoDespesas: -35,
      },
      categorias: [{ nome: 'Moradia', atual: 1300 }],
      sugestoes: [{ titulo: 'Crie um limite para Moradia' }],
    }
    expect(leituraDoMes(painel)).toBe(
      'As despesas estão menores que no mês passado, mas ainda exigem cautela. O primeiro passo: crie um limite para Moradia.'
    )
  })

  it('traduz o erro da API e o freio de requisições', () => {
    expect(mensagemDeErro({ response: { status: 429 } }, 'x')).toMatch(/Aguarde um minuto/)
    expect(mensagemDeErro({ response: { data: { message: 'Falhou' } } }, 'x')).toBe('Falhou')
    expect(mensagemDeErro(new Error('rede'), 'Padrão')).toBe('Padrão')
  })
})
