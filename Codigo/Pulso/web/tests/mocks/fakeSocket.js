import { vi } from 'vitest'

/** Socket em memória: `trigger` simula eventos vindos do servidor. */
export function createFakeSocket() {
  const listeners = new Map()

  const socket = {
    connected: false,
    active: false,
    on: vi.fn((event, listener) => {
      if (!listeners.has(event)) listeners.set(event, new Set())
      listeners.get(event).add(listener)
      return socket
    }),
    off: vi.fn((event, listener) => {
      listeners.get(event)?.delete(listener)
      return socket
    }),
    emit: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
    trigger(event, payload) {
      if (event === 'connect') socket.connected = true
      if (event === 'disconnect') socket.connected = false
      for (const listener of [...(listeners.get(event) ?? [])]) listener(payload)
    },
    reset() {
      listeners.clear()
      socket.connected = false
      socket.active = false
      socket.emit.mockClear()
      socket.connect.mockClear()
      socket.disconnect.mockClear()
    },
  }

  return socket
}

export const fakeSocket = createFakeSocket()
