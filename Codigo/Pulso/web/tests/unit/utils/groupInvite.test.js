import { describe, expect, it } from 'vitest'
import {
  buildGrupoInviteLink,
  codigoGrupoCompleto,
  formatarCodigoGrupoInput,
  formatGrupoCodigoDisplay,
  formatGrupoInviteLinkDisplay,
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

  it('formata link de convite para exibição', () => {
    expect(formatGrupoInviteLinkDisplay('PULSO-AB12CD34')).toMatch(/\/groups\/join\/PULSO-AB12CD34$/)
    expect(formatGrupoInviteLinkDisplay('https://pulsoapp.com/groups?convite=PULSO-AB12CD34')).toBe(
      'pulsoapp.com/groups/join/PULSO-AB12CD34'
    )
  })
})
