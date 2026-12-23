import { describe, expect, it } from 'vitest'
import {
  splitEqual,
  validarSomaPersonalizada,
  getParticipantesVisiveis,
  getPagador,
  montarPayloadEdicaoDivisao,
} from '@/utils/expenseSplitUtils.js'

describe('montarPayloadEdicaoDivisao (PULSO-TASK-194)', () => {
  const divisao = {
    valorTotal: '90.00',
    tipo: 'IGUAL',
    participantes: [
      { id: 'p1', nome: 'João', valor: '30.00', ehOrganizador: false, pagouAConta: false, status: 'PAGO' },
      { id: 'p2', nome: 'Maria', valor: '30.00', ehOrganizador: false, pagouAConta: false, status: 'PENDENTE' },
      { id: 'p3', nome: 'Você', valor: '30.00', ehOrganizador: true, pagouAConta: true, status: 'PAGO' },
    ],
  }
  const payloadBase = {
    titulo: 'Novo título',
    valorTotal: 90,
    tipo: 'IGUAL',
    data: '2026-04-20',
    participantes: [{ nome: 'joão' }, { nome: 'Maria' }],
    pagoPor: 'VOCE',
  }

  it('sem mudança estrutural não reenvia participantes, valor, tipo nem pagador', () => {
    expect(montarPayloadEdicaoDivisao(divisao, payloadBase)).toEqual({
      titulo: 'Novo título',
      data: '2026-04-20',
    })
  })

  it('reenvia tudo quando muda o valor total', () => {
    const payload = { ...payloadBase, valorTotal: 120 }
    expect(montarPayloadEdicaoDivisao(divisao, payload)).toBe(payload)
  })

  it('reenvia tudo quando muda a lista de participantes', () => {
    const payload = { ...payloadBase, participantes: [{ nome: 'João' }] }
    expect(montarPayloadEdicaoDivisao(divisao, payload)).toBe(payload)
  })

  it('reenvia tudo quando muda quem pagou', () => {
    const payload = { ...payloadBase, pagoPor: 'Maria' }
    expect(montarPayloadEdicaoDivisao(divisao, payload)).toBe(payload)
  })

  it('reenvia tudo quando muda um valor personalizado', () => {
    const personalizada = { ...divisao, tipo: 'PERSONALIZADA' }
    const igual = {
      ...payloadBase,
      tipo: 'PERSONALIZADA',
      participantes: [{ nome: 'João', valor: 30 }, { nome: 'Maria', valor: 30 }],
      valorOrganizador: 30,
    }
    expect(montarPayloadEdicaoDivisao(personalizada, igual)).not.toHaveProperty('participantes')

    const mudou = { ...igual, participantes: [{ nome: 'João', valor: 40 }, { nome: 'Maria', valor: 20 }] }
    expect(montarPayloadEdicaoDivisao(personalizada, mudou)).toBe(mudou)
  })
})

describe('expenseSplitUtils', () => {
  describe('splitEqual', () => {
    it('divide um valor exato igualmente', () => {
      expect(splitEqual(10, 2)).toEqual([5, 5])
    })

    it('distribui o resto de forma determinística', () => {
      expect(splitEqual(100, 3)).toEqual([33.34, 33.33, 33.33])
    })
  })

  describe('validarSomaPersonalizada', () => {
    it('aceita quando a soma bate com o total', () => {
      expect(validarSomaPersonalizada(100, [33.34, 33.33, 33.33])).toBe(true)
    })

    it('rejeita quando a soma não bate', () => {
      expect(validarSomaPersonalizada(100, [50, 40])).toBe(false)
    })
  })

  describe('getParticipantesVisiveis', () => {
    it('remove quem pagou a conta da lista visível', () => {
      const divisao = {
        participantes: [
          { id: 'p1', nome: 'João', pagouAConta: false },
          { id: 'p2', nome: 'Você', pagouAConta: true },
        ],
      }
      expect(getParticipantesVisiveis(divisao)).toEqual([
        { id: 'p1', nome: 'João', pagouAConta: false },
      ])
    })
  })

  describe('getPagador', () => {
    it('usa divisao.pagador quando disponível', () => {
      const divisao = { pagador: { id: 'p2', nome: 'Você' } }
      expect(getPagador(divisao)).toEqual({ id: 'p2', nome: 'Você' })
    })

    it('deriva o pagador a partir dos participantes quando pagador não vem pronto', () => {
      const divisao = {
        participantes: [
          { id: 'p1', nome: 'João', pagouAConta: false },
          { id: 'p2', nome: 'Você', pagouAConta: true },
        ],
      }
      expect(getPagador(divisao)).toEqual({ id: 'p2', nome: 'Você', pagouAConta: true })
    })
  })
})
