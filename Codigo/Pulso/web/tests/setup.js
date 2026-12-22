import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { fakeSocket } from './mocks/fakeSocket.js'

vi.mock('@/services/socketClient.js', async () => {
  const { fakeSocket: socket } = await import('./mocks/fakeSocket.js')
  return {
    SOCKET_PATH: '/api/socket.io',
    getSocketUrl: () => undefined,
    getSocket: () => socket,
    connectSocket: () => socket,
    disconnectSocket: vi.fn(),
  }
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  fakeSocket.reset()
})
