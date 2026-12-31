import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeSocket } from '../../mocks/fakeSocket.js'

vi.mock('@/services/notificationService.js', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    mapNotificacao: actual.mapNotificacao,
    AVISO_LIDO: actual.AVISO_LIDO,
    contarNaoLidas: vi.fn(),
    listarNotificacoes: vi.fn(),
  }
})

import * as notificationService from '@/services/notificationService.js'
import {
  NOTIFICATION_EVENT,
  POLL_MS,
  toastFromNotification,
  useNotificationCount,
  useNotificationList,
  useNotificationToasts,
} from '@/hooks/useNotifications.js'

const apiNotificacao = {
  id: 'n9',
  tipo: 'ORCAMENTO_ESTOURADO',
  titulo: 'Estourou',
  mensagem: 'Passou do limite',
  lida: false,
  linkAcao: '/budget',
  metadados: null,
  criadoEm: '2026-12-22T10:00:00.000Z',
}

describe('hooks/useNotifications — tempo real', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    notificationService.contarNaoLidas.mockReset().mockResolvedValue({ quantidade: 2 })
    notificationService.listarNotificacoes
      .mockReset()
      .mockResolvedValue({ notificacoes: [], total: 0, paginas: 1, pagina: 1 })
  })

  const pollingCalls = (spy) => spy.mock.calls.filter(([, delay]) => delay === POLL_MS).length

  it('para o polling quando conecta e incrementa o contador pelo evento', async () => {
    const setIntervalSpy = vi.spyOn(window, 'setInterval')
    const { result } = renderHook(() => useNotificationCount(), { reactStrictMode: false })
    await waitFor(() => expect(result.current.quantidade).toBe(2))
    expect(pollingCalls(setIntervalSpy)).toBe(1)

    setIntervalSpy.mockClear()
    act(() => fakeSocket.trigger('connect'))
    await waitFor(() => expect(result.current.connected).toBe(true))
    expect(pollingCalls(setIntervalSpy)).toBe(0)

    act(() => fakeSocket.trigger(NOTIFICATION_EVENT, apiNotificacao))
    expect(result.current.quantidade).toBe(3)
  })

  it('ignora reentrega de notification:new com o mesmo id no contador', async () => {
    const { result } = renderHook(() => useNotificationCount(), { reactStrictMode: false })
    await waitFor(() => expect(result.current.quantidade).toBe(2))

    act(() => fakeSocket.trigger(NOTIFICATION_EVENT, apiNotificacao))
    act(() => fakeSocket.trigger(NOTIFICATION_EVENT, apiNotificacao))
    expect(result.current.quantidade).toBe(3)

    act(() => fakeSocket.trigger(NOTIFICATION_EVENT, { ...apiNotificacao, id: 'n10' }))
    expect(result.current.quantidade).toBe(4)
  })

  it('volta ao polling quando o socket desconecta', async () => {
    fakeSocket.connected = true
    const setIntervalSpy = vi.spyOn(window, 'setInterval')
    const { result } = renderHook(() => useNotificationCount(), { reactStrictMode: false })
    await waitFor(() => expect(result.current.connected).toBe(true))
    expect(pollingCalls(setIntervalSpy)).toBe(0)

    act(() => fakeSocket.trigger('disconnect'))
    await waitFor(() => expect(pollingCalls(setIntervalSpy)).toBe(1))
  })

  it('insere a notificação recebida no topo da lista sem duplicar', async () => {
    const { result } = renderHook(() => useNotificationList({ lida: false }), {
      reactStrictMode: false,
    })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => fakeSocket.trigger(NOTIFICATION_EVENT, apiNotificacao))
    act(() => fakeSocket.trigger(NOTIFICATION_EVENT, apiNotificacao))

    expect(result.current.notificacoes).toHaveLength(1)
    expect(result.current.notificacoes[0]).toMatchObject({ id: 'n9', type: 'ORCAMENTO_ESTOURADO' })
    expect(result.current.total).toBe(1)
  })

  it('mostra toast imediato para notificação recebida pelo socket', () => {
    const onToast = vi.fn()
    renderHook(() => useNotificationToasts({ onToast }), { reactStrictMode: false })

    act(() => fakeSocket.trigger(NOTIFICATION_EVENT, apiNotificacao))

    expect(onToast).toHaveBeenCalledWith({
      variant: 'error',
      title: 'Estourou',
      message: 'Passou do limite',
    })
  })

  it('toastFromNotification ignora tipos sem toast', () => {
    expect(toastFromNotification({ type: 'OUTRO' })).toBeNull()
    expect(toastFromNotification({ type: 'META_ATINGIDA', title: 'T', description: 'D' })).toEqual({
      variant: 'success',
      title: 'T',
      message: 'D',
    })
  })

  it('aviso lido em outro aparelho sai da lista de não lidas e vira lido na lista completa', async () => {
    const item = (id) => ({ id, type: 'CONQUISTA', title: id, timestamp: '2026-12-01T12:00:00Z', read: false })
    notificationService.contarNaoLidas.mockResolvedValue({ quantidade: 2 })
    notificationService.listarNotificacoes.mockResolvedValue({
      notificacoes: [item('a'), item('b')],
      total: 2,
      paginas: 1,
      pagina: 1,
    })
    const novas = renderHook(() => useNotificationList({ lida: false }))
    const todas = renderHook(() => useNotificationList({ lida: null }))
    const conta = renderHook(() => useNotificationCount())
    await waitFor(() => expect(todas.result.current.notificacoes).toHaveLength(2))
    await waitFor(() => expect(conta.result.current.quantidade).toBe(2))

    notificationService.contarNaoLidas.mockResolvedValue({ quantidade: 1 })
    act(() => fakeSocket.trigger('notification:read', { ids: ['a'] }))
    expect(novas.result.current.notificacoes.map((n) => n.id)).toEqual(['b'])
    expect(todas.result.current.notificacoes.map((n) => n.read)).toEqual([true, false])
    await waitFor(() => expect(conta.result.current.quantidade).toBe(1))

    act(() => window.dispatchEvent(new CustomEvent(notificationService.AVISO_LIDO, { detail: { todas: true } })))
    expect(novas.result.current.notificacoes).toEqual([])
    expect(conta.result.current.quantidade).toBe(0)
  })
})
