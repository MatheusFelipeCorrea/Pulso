import { describe, expect, it, vi } from 'vitest'
import { adiantarTela } from '@/telas.js'
import { tituloDe } from '@/hooks/useTituloDaPagina.js'
import { telaSobDemanda } from '@/utils/telaSobDemanda.js'

describe('adiantarTela', () => {
  it('só adianta com sessão marcada e endereço da área logada', () => {
    expect(adiantarTela('/goals')).toBe(false)
    window.localStorage.setItem('pulso:session-hint', '1')
    expect(adiantarTela('/goals')).toBe(true)
    expect(adiantarTela('/settings/avisos')).toBe(true)
    expect(adiantarTela('/login')).toBe(false)
    window.localStorage.clear()
  })

  it('falha ao adiantar não quebra nada', async () => {
    const importar = vi.fn().mockRejectedValue(new Error('sem rede'))
    await expect(telaSobDemanda(importar).adiantar()).resolves.toBeUndefined()
  })
})

describe('título da aba', () => {
  it.each([
    ['/', 'Pulso, o pulso da sua vida financeira'],
    ['/trips', 'Viagens | Pulso'],
    ['/trips/abc', 'Viagem | Pulso'],
    ['/settings', 'Configurações | Pulso'],
    ['/register/email-sent', 'Criar conta | Pulso'],
    ['/nada', 'Página não encontrada | Pulso'],
  ])('%s', (rota, titulo) => expect(tituloDe(rota)).toBe(titulo))
})
