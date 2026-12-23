import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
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

/**
 * Entra na sala do grupo (`chat:join`) enquanto houver conexão.
 * Só retorna `true` depois do ack `{ ok: true }`; ack negado ou ausente mantém o polling do chamador.
 */
export function useGroupChatRoom(grupoId, connected) {
  const [sala, setSala] = useState({ grupoId: null, ok: false })

  useEffect(() => {
    if (!grupoId || !connected) return undefined
    const socket = getSocket()
    let ativo = true
    socket.emit('chat:join', { grupoId }, (resposta) => {
      if (ativo) setSala({ grupoId, ok: resposta?.ok === true })
    })
    return () => {
      ativo = false
      setSala({ grupoId: null, ok: false })
      socket.emit('chat:leave', { grupoId })
    }
  }, [grupoId, connected])

  return Boolean(connected && sala.grupoId === grupoId && sala.ok)
}
