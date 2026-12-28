import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.unmock('@/services/socketClient.js')

const ioMock = vi.hoisted(() => vi.fn())
const apiPost = vi.hoisted(() => vi.fn())

vi.mock('socket.io-client', () => ({ io: ioMock }))
vi.mock('@/services/api.js', () => ({ default: { post: apiPost }, refreshSession: apiPost }))

const createStubSocket = () => {
  const handlers = {}
  return {
    handlers,
    connected: false,
    active: false,
    on: vi.fn((event, fn) => {
      handlers[event] = fn
    }),
    connect: vi.fn(),
    disconnect: vi.fn(),
  }
}

const loadClient = async () => {
  vi.resetModules()
  return import('@/services/socketClient.js')
}

describe('services/socketClient', () => {
  let stub

  beforeEach(() => {
    stub = createStubSocket()
    ioMock.mockReset().mockReturnValue(stub)
    apiPost.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('usa VITE_WS_URL quando definido', async () => {
    vi.stubEnv('VITE_WS_URL', 'https://pulso-api-dev.onrender.com/')
    const { getSocketUrl } = await loadClient()
    expect(getSocketUrl()).toBe('https://pulso-api-dev.onrender.com')
  })

  it('deriva a origem de VITE_API_URL', async () => {
    vi.stubEnv('VITE_WS_URL', '')
    vi.stubEnv('VITE_API_URL', 'https://pulso-api-prod.onrender.com/api')
    const { getSocketUrl } = await loadClient()
    expect(getSocketUrl()).toBe('https://pulso-api-prod.onrender.com')
  })

  it('cria uma única conexão sob /api com credenciais', async () => {
    const { connectSocket, SOCKET_PATH } = await loadClient()

    connectSocket()
    connectSocket()

    expect(ioMock).toHaveBeenCalledTimes(1)
    expect(ioMock.mock.calls[0][1]).toMatchObject({
      path: SOCKET_PATH,
      withCredentials: true,
      autoConnect: false,
    })
    expect(SOCKET_PATH).toBe('/api/socket.io')
  })

  it('renova a sessão uma vez e reconecta após handshake não autorizado', async () => {
    apiPost.mockResolvedValue({})
    const { connectSocket } = await loadClient()
    connectSocket()
    stub.connect.mockClear()

    stub.handlers.connect_error(new Error('unauthorized'))
    stub.handlers.connect_error(new Error('unauthorized'))
    await vi.waitFor(() => expect(stub.connect).toHaveBeenCalledTimes(1))

    expect(apiPost).toHaveBeenCalledTimes(1)
    expect(apiPost).toHaveBeenCalledWith()
  })

  it('ignora erros de rede sem tentar renovar a sessão', async () => {
    const { connectSocket } = await loadClient()
    connectSocket()

    stub.handlers.connect_error(new Error('xhr poll error'))

    expect(apiPost).not.toHaveBeenCalled()
  })
})
