import { io } from 'socket.io-client'
import api from './api.js'

/** Mesmo prefixo da API: o cookie de acesso tem `path: '/api'`. */
export const SOCKET_PATH = '/api/socket.io'

/**
 * Origem do servidor de WebSocket.
 * VITE_WS_URL tem prioridade; senão deriva de VITE_API_URL; sem nenhum, usa a mesma origem (proxy do Vite).
 */
export function getSocketUrl() {
  const wsUrl = import.meta.env.VITE_WS_URL
  if (wsUrl) return wsUrl.replace(/\/$/, '')

  const apiUrl = import.meta.env.VITE_API_URL
  if (apiUrl) return apiUrl.replace(/\/$/, '').replace(/\/api$/, '')

  return undefined
}

let socket = null
let authRetried = false

function handleConnectError(error) {
  if (error?.message !== 'unauthorized' || authRetried) return
  authRetried = true
  api
    .post('/auth/refresh')
    .then(() => socket?.connect())
    .catch(() => {
      /* sem sessão: segue no polling */
    })
}

export function getSocket() {
  if (!socket) {
    socket = io(getSocketUrl(), {
      path: SOCKET_PATH,
      withCredentials: true,
      autoConnect: false,
      transports: ['websocket', 'polling'],
    })
    socket.on('connect', () => {
      authRetried = false
    })
    socket.on('connect_error', handleConnectError)
  }
  return socket
}

export function connectSocket() {
  const instance = getSocket()
  if (!instance.connected && !instance.active) instance.connect()
  return instance
}

export function disconnectSocket() {
  socket?.disconnect()
}
