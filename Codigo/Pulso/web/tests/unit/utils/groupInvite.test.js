import { describe, expect, it } from 'vitest'
import {
  buildGrupoInviteLink,
  codigoGrupoCompleto,
  formatarCodigoGrupoInput,
  formatGrupoCodigoDisplay,
  normalizarCodigoGrupo,
} from '@/utils/groupInvite.js'

describe('groupInvite', () => {
  it('formata input do código', () => {
    expect(formatarCodigoGrupoInput('x7k2m9qa')).toBe('PULSO-X7K2M9QA')
    expect(normalizarCodigoGrupo('pulso-ab12cd34')).toBe('PULSO-AB12CD34')
  })

  it('detecta código completo', () => {
    expect(codigoGrupoCompleto('PULSO-AB12CD34')).toBe(true)
    expect(codigoGrupoCompleto('PULSO-AB12')).toBe(false)
  })

  it('monta link de convite', () => {
    expect(buildGrupoInviteLink('PULSO-AB12CD34')).toContain('/groups/join/PULSO-AB12CD34')
  })

  it('formata código para exibição', () => {
    expect(formatGrupoCodigoDisplay('pulso-x7k2m9qa')).toBe('PULSO-X7K2M9QA')
  })

})
