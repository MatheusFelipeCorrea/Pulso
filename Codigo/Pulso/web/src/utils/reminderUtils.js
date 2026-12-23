/** Lembrete com valor monetário (conta, fatura, etc.) */
export function reminderHasPayment(item) {
  const valor = item?.valor
  if (valor == null || valor === '') return false
  return Number(valor) > 0
}

export function getReminderMarkLabel(item, { short = false } = {}) {
  if (reminderHasPayment(item)) {
    return short ? 'Marcar pago' : 'Marcar como pago'
  }
  return short ? 'Marcar feito' : 'Marcar como feito'
}

export function getReminderMarkShortLabel(item) {
  return getReminderMarkLabel(item, { short: true })
}

/**
 * Toast após salvar um lembrete. Usa o `sincronizado` devolvido pela API
 * (o sync com o Google pode falhar sem erro HTTP).
 * @returns {{ type: 'success' | 'warning', message: string }}
 */
export function getReminderSaveFeedback({ editing = false, requestedSync = false, lembrete } = {}) {
  const syncFalhou = requestedSync && !lembrete?.sincronizado

  if (editing) {
    return syncFalhou
      ? {
          type: 'warning',
          message:
            'Lembrete atualizado, mas não foi sincronizado com o Google Agenda. Verifique a conexão e tente novamente.',
        }
      : { type: 'success', message: 'Lembrete atualizado!' }
  }

  if (!requestedSync) return { type: 'success', message: 'Lembrete criado!' }

  return syncFalhou
    ? {
        type: 'warning',
        message:
          'Lembrete criado, mas não foi sincronizado com o Google Agenda. Verifique a conexão e tente novamente.',
      }
    : { type: 'success', message: 'Lembrete criado e sincronizado com o Google Agenda!' }
}
