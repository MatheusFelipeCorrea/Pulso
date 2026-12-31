import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import * as notificationService from '@/services/notificationService.js'
import { resolveNotificationRoute } from '@/utils/notificationRoutes.js'

/** Ações de um aviso. As listas e o contador se acertam pelo sinal de "lido", inclusive em outra aba. */
export function useAbrirAviso() {
  const navigate = useNavigate()
  const toast = useToast()
  const [lendo, setLendo] = useState(null)

  const ler = useCallback(
    async (id) => {
      setLendo(id)
      try {
        await notificationService.marcarComoLida(id)
      } catch {
        toast.error('Não consegui marcar como lido')
      } finally {
        setLendo(null)
      }
    },
    [toast]
  )

  const lerTudo = useCallback(async () => {
    try {
      await notificationService.marcarTodasLidas()
      toast.success('Tudo lido')
    } catch {
      toast.error('Não consegui marcar como lido')
    }
  }, [toast])

  const abrir = useCallback(
    (aviso) => {
      // marcar falhar não pode impedir a pessoa de ir
      if (!aviso.read) notificationService.marcarComoLida(aviso.id).catch(() => {})
      const rota = resolveNotificationRoute(aviso)
      if (rota) navigate(rota)
    },
    [navigate]
  )

  return { ler, lerTudo, abrir, lendo }
}
