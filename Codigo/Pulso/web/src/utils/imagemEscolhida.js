export const FOTO_ACEITA = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
export const FOTO_MAXIMO = 2 * 1024 * 1024

/** Motivo para recusar a foto, ou null quando serve. */
export function recusarFoto(file) {
  if (!file) return 'Escolhe uma foto.'
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Usa uma foto em JPG, PNG ou WEBP.'
  if (file.size > FOTO_MAXIMO) return 'A foto pode ter até 2 MB.'
  return null
}
