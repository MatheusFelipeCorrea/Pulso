import { describe, expect, it } from 'vitest'
import {
  deleteAccountMessage,
  deleteGenericMessage,
  deleteGoalMessage,
  deleteGroupMessage,
  deleteRecurringTransactionMessage,
  deleteReminderMessage,
  deleteTransactionMessage,
  deleteTripMessage,
  deleteTripExpenseMessage,
  leaveGroupMessage,
} from '@/utils/confirmDeleteMessages.js'

describe('confirmDeleteMessages', () => {
  it('gera mensagens específicas com nome interpolado', () => {
    expect(deleteTransactionMessage('Mercado')).toContain('"Mercado"')
    expect(deleteRecurringTransactionMessage('Assinatura')).toContain('recorrente')
    expect(deleteGoalMessage('Reserva')).toContain('O dinheiro continua onde tá')
    expect(deleteTripMessage('Férias')).toContain('dados relacionados')
    expect(deleteTripExpenseMessage('Passagens')).toContain('excluída permanentemente')
    expect(deleteReminderMessage('Pagar fatura')).toContain('excluído permanentemente')
    expect(deleteGroupMessage('Time A')).toContain('todos os dados')
    expect(leaveGroupMessage('Time A')).toContain('sairá do grupo')
    expect(deleteGenericMessage('Item')).toContain('não pode ser desfeita')
  })

  it('avisa na mãe recorrente que "só esta" pode encerrar a série (BUG-06)', () => {
    const msg = deleteRecurringTransactionMessage('Assinatura', { isMae: true })
    expect(msg).toContain('primeira ocorrência')
    expect(msg).toContain('a série será encerrada')
    expect(msg).toContain('apaga a série inteira')
    expect(deleteRecurringTransactionMessage('Assinatura')).toContain('O histórico anterior será mantido')
  })

  it('retorna mensagem de exclusão de conta', () => {
    expect(deleteAccountMessage()).toContain('TODOS os seus dados')
  })
})
