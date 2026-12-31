import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrirTela } from '@/utils/telaSobDemanda.js'

const falha = () => Promise.reject(new Error('Failed to fetch dynamically imported module'))

describe('telaSobDemanda', () => {
  beforeEach(() => window.sessionStorage.clear())

  it('recarrega uma vez quando o pacote sumiu do servidor e desiste na segunda', async () => {
    const recarregar = vi.fn()
    abrirTela(falha, recarregar)
    await vi.waitFor(() => expect(recarregar).toHaveBeenCalledTimes(1))
    await expect(abrirTela(falha, recarregar)).rejects.toThrow('Failed to fetch')
    expect(recarregar).toHaveBeenCalledTimes(1)
  })

  it('abrir com sucesso libera uma nova tentativa no futuro', async () => {
    const recarregar = vi.fn()
    abrirTela(falha, recarregar)
    await vi.waitFor(() => expect(recarregar).toHaveBeenCalled())
    await expect(abrirTela(() => Promise.resolve({ default: 1 }), recarregar)).resolves.toEqual({ default: 1 })
    abrirTela(falha, recarregar)
    await vi.waitFor(() => expect(recarregar).toHaveBeenCalledTimes(2))
  })
})
