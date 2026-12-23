import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { fakeSocket } from '../../mocks/fakeSocket.js'
import { useGroupChatRoom } from '@/hooks/useRealtime.js'

const ultimoAckDoJoin = () => {
  const chamada = fakeSocket.emit.mock.calls.filter(([evento]) => evento === 'chat:join').at(-1)
  return chamada?.[2]
}

describe('hooks/useRealtime — useGroupChatRoom (PULSO-TASK-181)', () => {
  it('só considera a sala ativa depois do ack { ok: true }', () => {
    const { result } = renderHook(() => useGroupChatRoom('g1', true), { reactStrictMode: false })

    expect(fakeSocket.emit).toHaveBeenCalledWith('chat:join', { grupoId: 'g1' }, expect.any(Function))
    expect(result.current).toBe(false)

    act(() => ultimoAckDoJoin()({ ok: true }))
    expect(result.current).toBe(true)
  })

  it('ack negado mantém a sala inativa (o chamador segue no polling)', () => {
    const { result } = renderHook(() => useGroupChatRoom('g1', true), { reactStrictMode: false })

    act(() => ultimoAckDoJoin()({ ok: false, error: 'FORBIDDEN' }))
    expect(result.current).toBe(false)
  })

  it('sem conexão não entra na sala', () => {
    const { result } = renderHook(() => useGroupChatRoom('g1', false), { reactStrictMode: false })

    expect(fakeSocket.emit).not.toHaveBeenCalled()
    expect(result.current).toBe(false)
  })

  it('ao desconectar volta a inativa e sai da sala', () => {
    const { result, rerender } = renderHook(({ conectado }) => useGroupChatRoom('g1', conectado), {
      initialProps: { conectado: true },
      reactStrictMode: false,
    })
    act(() => ultimoAckDoJoin()({ ok: true }))
    expect(result.current).toBe(true)

    rerender({ conectado: false })
    expect(result.current).toBe(false)
    expect(fakeSocket.emit).toHaveBeenCalledWith('chat:leave', { grupoId: 'g1' })
  })
})
