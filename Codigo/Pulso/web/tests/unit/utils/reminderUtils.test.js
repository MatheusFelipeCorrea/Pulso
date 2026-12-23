import { describe, expect, it } from 'vitest'

import {
  getReminderMarkLabel,
  getReminderMarkShortLabel,
  getReminderSaveFeedback,
  reminderHasPayment,
} from '@/utils/reminderUtils.js'

describe('utils/reminderUtils', () => {
  it('identifica lembretes com valor monetário válido', () => {
    expect(reminderHasPayment({ valor: 10 })).toBe(true)
    expect(reminderHasPayment({ valor: '15.5' })).toBe(true)
    expect(reminderHasPayment({ valor: 0 })).toBe(false)
    expect(reminderHasPayment({ valor: '' })).toBe(false)
    expect(reminderHasPayment({})).toBe(false)
  })

  it('retorna labels corretos para marcar lembretes', () => {
    expect(getReminderMarkLabel({ valor: 100 })).toBe('Marcar como pago')
    expect(getReminderMarkLabel({ valor: 100 }, { short: true })).toBe('Marcar pago')
    expect(getReminderMarkLabel({ valor: null })).toBe('Marcar como feito')
    expect(getReminderMarkShortLabel({ valor: null })).toBe('Marcar feito')
  })

  describe('getReminderSaveFeedback (BUG-11)', () => {
    it('confirma sincronização só quando a API devolve sincronizado: true', () => {
      expect(
        getReminderSaveFeedback({ requestedSync: true, lembrete: { sincronizado: true } })
      ).toEqual({ type: 'success', message: 'Lembrete criado e sincronizado com o Google Agenda!' })
    })

    it('avisa quando o sync falhou na criação', () => {
      const feedback = getReminderSaveFeedback({
        requestedSync: true,
        lembrete: { sincronizado: false },
      })
      expect(feedback.type).toBe('warning')
      expect(feedback.message).toMatch(/não foi sincronizado com o Google Agenda/)
    })

    it('mantém a mensagem simples quando o sync não foi pedido', () => {
      expect(getReminderSaveFeedback({ lembrete: { sincronizado: false } })).toEqual({
        type: 'success',
        message: 'Lembrete criado!',
      })
    })

    it('avisa quando o sync falhou na edição', () => {
      const feedback = getReminderSaveFeedback({
        editing: true,
        requestedSync: true,
        lembrete: { sincronizado: false },
      })
      expect(feedback.type).toBe('warning')
      expect(feedback.message).toMatch(/^Lembrete atualizado, mas/)
    })

    it('confirma a edição quando sincronizou ou quando o sync não foi pedido', () => {
      const sucesso = { type: 'success', message: 'Lembrete atualizado!' }
      expect(
        getReminderSaveFeedback({ editing: true, requestedSync: true, lembrete: { sincronizado: true } })
      ).toEqual(sucesso)
      expect(getReminderSaveFeedback({ editing: true, lembrete: { sincronizado: false } })).toEqual(
        sucesso
      )
    })
  })
})
