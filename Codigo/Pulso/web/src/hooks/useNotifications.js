import { useCallback, useEffect, useRef, useState } from 'react'
import * as notificationService from '@/services/notificationService.js'
import { useSocketConnected, useSocketEvent } from '@/hooks/useRealtime.js'

/** Polling só como fallback enquanto o WebSocket estiver desconectado. */
export const POLL_MS = 30_000
const PAGE_SIZE = 20
const MAX_TRACKED_IDS = 500
export const NOTIFICATION_EVENT = 'notification:new'

export const READ_EVENT = 'notification:read'

/** Chama `onLido({ ids } | { todas: true })` quando algo é lido aqui, em outra aba ou em outro aparelho. */
export function useAvisoLido(onLido, { enabled = true } = {}) {
  const ref = useRef(onLido)
  useEffect(() => {
    ref.current = onLido
  })
  useSocketEvent(READ_EVENT, (payload) => ref.current(payload ?? {}), { enabled })
  useEffect(() => {
    if (!enabled) return undefined
    const aoLer = (event) => ref.current(event.detail ?? {})
    window.addEventListener(notificationService.AVISO_LIDO, aoLer)
    return () => window.removeEventListener(notificationService.AVISO_LIDO, aoLer)
  }, [enabled])
}

const TOAST_VARIANTS = {
  ALERTA_ORCAMENTO: 'warning',
  ORCAMENTO_ESTOURADO: 'error',
  RECEITA_REGISTRADA: 'success',
  DESPESA_REGISTRADA: 'info',
  TRANSFERENCIA_REGISTRADA: 'info',
  META_ATINGIDA: 'success',
  CONQUISTA: 'success',
  STREAK: 'info',
  INSIGHT_IA: 'info',
  GRUPO_ATIVIDADE: 'info',
}

export function toastFromNotification(item) {
  const variant = TOAST_VARIANTS[item?.type]
  if (!variant) return null
  return { variant, title: item.title, message: item.description }
}

export function useNotificationCount({ enabled = true } = {}) {
  const [quantidade, setQuantidade] = useState(0)
  const [loading, setLoading] = useState(true)
  const connected = useSocketConnected({ enabled })
  const seenIdsRef = useRef(new Set())

  const reload = useCallback(
    async (signal) => {
      if (!enabled) return
      try {
        const data = await notificationService.contarNaoLidas({ signal })
        setQuantidade(data.quantidade ?? 0)
      } catch (err) {
        if (signal?.aborted || err.code === 'ERR_CANCELED') return
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [enabled]
  )

  // o mesmo aviso pode sair pela aba e pelo tempo real: contar de novo no servidor evita descontar duas vezes
  useAvisoLido(({ todas }) => (todas ? setQuantidade(0) : reload()), { enabled })

  // PULSO-TASK-224 (BUG-22): deduplicar eventos notification:new por id no contador
  useSocketEvent(
    NOTIFICATION_EVENT,
    (payload) => {
      const id = payload?.id
      if (id != null) {
        if (seenIdsRef.current.has(id)) return
        if (seenIdsRef.current.size >= MAX_TRACKED_IDS) {
          const oldest = seenIdsRef.current.values().next().value
          seenIdsRef.current.delete(oldest)
        }
        seenIdsRef.current.add(id)
      }
      setQuantidade((prev) => prev + 1)
    },
    { enabled }
  )

  useEffect(() => {
    if (!enabled) {
      seenIdsRef.current.clear()
      return undefined
    }
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    reload(controller.signal)
    if (connected) return () => controller.abort()

    const timer = window.setInterval(() => reload(controller.signal), POLL_MS)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [enabled, reload, connected])

  return { quantidade, loading, reload, setQuantidade, connected }
}

export function useNotificationList({ enabled = true, lida = false, limite = PAGE_SIZE } = {}) {
  const [notificacoes, setNotificacoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [paginas, setPaginas] = useState(1)
  const [total, setTotal] = useState(0)
  const [falhou, setFalhou] = useState(false)

  const reload = useCallback(
    async (signal, { page = 1, append = false } = {}) => {
      if (!enabled) return
      if (append) setLoadingMore(true)
      else setLoading(true)

      try {
        const data = await notificationService.listarNotificacoes({ lida, limite, pagina: page }, { signal })

        setFalhou(false)
        setPagina(data.pagina)
        setPaginas(data.paginas)
        setTotal(data.total)

        setNotificacoes((prev) =>
          // aviso que chega empurra a página: o repetido não entra de novo
          append ? [...prev, ...data.notificacoes.filter((n) => !prev.some((p) => p.id === n.id))] : data.notificacoes
        )
      } catch (err) {
        if (signal?.aborted || err.code === 'ERR_CANCELED') return
        setFalhou(true)
      } finally {
        if (!signal?.aborted) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [enabled, lida, limite]
  )

  useAvisoLido(
    ({ todas, ids = [] }) => {
      const foi = (n) => todas || ids.includes(n.id)
      setNotificacoes((prev) =>
        lida === false ? prev.filter((n) => !foi(n)) : prev.map((n) => (foi(n) ? { ...n, read: true } : n))
      )
    },
    { enabled }
  )

  const knownIdsRef = useRef(new Set())
  useEffect(() => {
    knownIdsRef.current = new Set(notificacoes.map((n) => n.id))
  }, [notificacoes])

  useSocketEvent(
    NOTIFICATION_EVENT,
    (payload) => {
      const item = notificationService.mapNotificacao(payload)
      if (knownIdsRef.current.has(item.id)) return
      knownIdsRef.current.add(item.id)
      setNotificacoes((prev) => [item, ...prev])
      setTotal((t) => t + 1)
    },
    { enabled: enabled && lida !== true }
  )

  const loadMore = useCallback(() => {
    if (loadingMore || pagina >= paginas) return
    // conta pelo que está na tela: ler um aviso puxa os de baixo para cima, e `pagina + 1` pularia alguns
    reload(undefined, { page: Math.floor(notificacoes.length / limite) + 1, append: true })
  }, [loadingMore, pagina, paginas, reload, notificacoes.length, limite])

  const reset = useCallback(() => {
    setPagina(1)
    setPaginas(1)
    setTotal(0)
    setNotificacoes([])
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    reset()
    reload(controller.signal, { page: 1, append: false })
    return () => controller.abort()
  }, [enabled, lida, limite, reload, reset])

  const hasMore = pagina < paginas

  // leu tudo o que estava na tela, mas ainda há mais: busca em vez de dizer que acabou
  const acabouSoNaTela = enabled && lida === false && !loading && !falhou && !notificacoes.length && hasMore
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca os próximos avisos
    if (acabouSoNaTela) reload()
  }, [acabouSoNaTela, reload])

  return {
    notificacoes,
    loading,
    loadingMore,
    falhou,
    reload,
    loadMore,
    hasMore,
    total,
    setNotificacoes,
    reset,
  }
}

export function useNotificationToasts({ enabled = true, onToast } = {}) {
  const lastPollRef = useRef(new Date().toISOString())
  const active = enabled && Boolean(onToast)
  const connected = useSocketConnected({ enabled: active })

  useSocketEvent(
    NOTIFICATION_EVENT,
    (payload) => {
      const toast = toastFromNotification(notificationService.mapNotificacao(payload))
      if (toast) onToast(toast)
    },
    { enabled: active }
  )

  useEffect(() => {
    if (!active || connected) return undefined

    let cancelled = false
    lastPollRef.current = new Date().toISOString()

    const poll = async () => {
      const since = lastPollRef.current
      lastPollRef.current = new Date().toISOString()

      try {
        const { notificacoes } = await notificationService.listarNotificacoes({
          lida: false,
          limite: PAGE_SIZE,
          pagina: 1,
        })

        for (const item of notificacoes) {
          if (new Date(item.timestamp) < new Date(since)) continue
          const toast = toastFromNotification(item)
          if (toast) onToast(toast)
        }
      } catch {
        /* ignore polling errors */
      }
    }

    const timer = window.setInterval(() => {
      if (!cancelled) poll()
    }, POLL_MS)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [active, connected, onToast])
}
