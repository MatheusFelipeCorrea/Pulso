/** Infere o tipo da observação a partir do conteúdo preenchido. */
export function inferObservationTipo({ checklist = [], linkUrl = '' } = {}) {
  const hasChecklist = (checklist ?? []).some((item) => String(item?.texto ?? '').trim())
  const hasLink = Boolean(String(linkUrl ?? '').trim())

  if (hasChecklist && hasLink) return 'GERAL'
  if (hasChecklist) return 'CHECKLIST'
  if (hasLink) return 'LINK'
  return null
}
