import { describe, expect, it } from 'vitest'
import {
  calcularSaldosViagem,
  formatGroupTripTotal,
  getGroupTripTotalInCurrency,
  mergeTripMemberColumns,
  mesclarMensagensChat,
} from '@/utils/groupDetailUtils.js'

describe('groupDetailUtils — mesclarMensagensChat (PULSO-TASK-227)', () => {
  const msg = (id, criadoEm, conteudo = id) => ({ id, criadoEm, conteudo })

  it('mantém o histórico antigo e acrescenta as recentes em ordem cronológica', () => {
    const atuais = [msg('m1', '2026-12-01T10:00:00.000Z'), msg('m2', '2026-12-01T10:05:00.000Z')]
    const recentes = [msg('m4', '2026-12-01T10:20:00.000Z'), msg('m3', '2026-12-01T10:10:00.000Z')]

    expect(mesclarMensagensChat(atuais, recentes).map((m) => m.id)).toEqual(['m1', 'm2', 'm3', 'm4'])
  })

  it('não duplica mensagem recebida pelo socket e pelo polling; a versão recente prevalece', () => {
    const atuais = [msg('m1', '2026-12-01T10:00:00.000Z', 'antiga')]
    const recentes = [msg('m1', '2026-12-01T10:00:00.000Z', 'atualizada')]

    expect(mesclarMensagensChat(atuais, recentes)).toEqual([
      msg('m1', '2026-12-01T10:00:00.000Z', 'atualizada'),
    ])
  })

  it('aceita listas vazias', () => {
    expect(mesclarMensagensChat([], [])).toEqual([])
    expect(mesclarMensagensChat([], [msg('m1', '2026-12-01T10:00:00.000Z')])).toHaveLength(1)
  })
})

describe('groupDetailUtils — divisão de viagem', () => {
  const membros = [
    { id: 'a', nome: 'Ana', urlAvatar: null, souEu: false },
    { id: 'b', nome: 'Bruno', urlAvatar: null, souEu: true },
  ]

  const viagemMembros = [
    { usuarioId: 'a', nome: 'Ana', urlAvatar: null, despesas: [], total: '300.00' },
    { usuarioId: 'b', nome: 'Bruno', urlAvatar: null, despesas: [], total: '100.00' },
  ]

  it('modo PRETENSAO mantém total declarado', () => {
    const colunas = mergeTripMemberColumns(membros, viagemMembros)
    const saldos = calcularSaldosViagem(colunas, '400.00', 'PRETENSAO')

    expect(saldos[0].saldo).toBe(300)
    expect(saldos[0].labelSaldo).toBe('deve')
  })

  it('modo IGUAL calcula crédito e débito', () => {
    const colunas = mergeTripMemberColumns(membros, viagemMembros)
    const saldos = calcularSaldosViagem(colunas, '400.00', 'IGUAL')

    expect(saldos[0].tipoSaldo).toBe('credito')
    expect(saldos[1].tipoSaldo).toBe('deve')
  })
})

describe('groupDetailUtils — total da viagem do grupo na moeda local (PULSO-TASK-234)', () => {
  it('formata o total na moeda da viagem com a conversão em R$', () => {
    const total = formatGroupTripTotal({ moeda: 'USD', totalGrupo: '1000.00', totalGrupoMoeda: '200.00' })

    expect(total.principal).toMatch(/US\$\s?200,00/)
    expect(total.secundario).toMatch(/≈ R\$\s?1\.000,00/)
  })

  it('viagem em BRL ou resposta antiga mantém o total em R$', () => {
    expect(formatGroupTripTotal({ moeda: 'BRL', totalGrupo: '500.00' })).toEqual({
      principal: expect.stringMatching(/R\$\s?500,00/),
      secundario: null,
    })
    expect(formatGroupTripTotal({ moeda: 'USD', totalGrupo: '500.00' }).principal).toMatch(/R\$\s?500,00/)
  })

  it('cotação indisponível não exibe total parcial em R$', () => {
    const total = formatGroupTripTotal({
      moeda: 'USD',
      totalGrupo: '500.00',
      totalGrupoMoeda: null,
      cotacaoIndisponivel: true,
    })

    expect(total).toEqual({ principal: '—', secundario: 'Cotação indisponível' })
  })

  it('total para o preview do modal fica na moeda da viagem', () => {
    expect(getGroupTripTotalInCurrency({ moeda: 'USD', totalGrupo: '1000.00', totalGrupoMoeda: '200.00' })).toBe(200)
    expect(getGroupTripTotalInCurrency({ moeda: 'USD', totalGrupo: '500.00', totalGrupoMoeda: null })).toBeNull()
    expect(getGroupTripTotalInCurrency({ moeda: 'BRL', totalGrupo: '500.00' })).toBe(500)
    expect(getGroupTripTotalInCurrency(null)).toBe(0)
  })
})
