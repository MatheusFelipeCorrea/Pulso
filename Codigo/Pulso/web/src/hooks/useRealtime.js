import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { connectSocket, getSocket } from '@/services/socketClient.js'

const subscribeConnection = (onChange) => {
  const socket = connectSocket()
  socket.on('connect', onChange)
  socket.on('disconnect', onChange)
  return () => {
    socket.off('connect', onChange)
    socket.off('disconnect', onChange)
  }
}

const subscribeNothing = () => () => {}

/** Estado da conexão em tempo real; conecta o socket na primeira assinatura. */
export function useSocketConnected({ enabled = true } = {}) {
  return useSyncExternalStore(
    enabled ? subscribeConnection : subscribeNothing,
    () => enabled && getSocket().connected,
    () => false
  )
}

/** Assina um evento do servidor mantendo o handler mais recente sem reassinar. */
export function useSocketEvent(event, handler, { enabled = true } = {}) {
  const handlerRef = useRef(handler)

  useLayoutEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    if (!enabled) return undefined
    const socket = connectSocket()
    const listener = (payload) => handlerRef.current?.(payload)
    socket.on(event, listener)
    return () => {
      socket.off(event, listener)
    }
  }, [event, enabled])
}
