import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { CalendarioRepete } from '@/components/illustrations/desenhos/CalendarioRepete.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import * as calendarService from '@/services/calendarService.js'

export function GoogleCalendarBanner({ onStatusChange, refreshToken = 0, onOpenResync }) {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast
  const onStatusChangeRef = useRef(onStatusChange)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  onStatusChangeRef.current = onStatusChange
  const [status, setStatus] = useState(null)
  const [pendentes, setPendentes] = useState({
    futuros: 0,
    todos: 0,
    futurosNaoPagos: 0,
    todosNaoPagos: 0,
  })
  const [loading, setLoading] = useState(true)
  const [aberta, setAberta] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const carregar = useCallback(async () => {
    setLoading(true)
    try {
      const data = await calendarService.obterStatusGoogle()
      setStatus(data)
      onStatusChangeRef.current?.(data)

      if (data.conectado) {
        const counts = await calendarService.obterPendentesSyncGoogle()
        setPendentes(counts)
      } else {
        setPendentes({ futuros: 0, todos: 0, futurosNaoPagos: 0, todosNaoPagos: 0 })
      }
    } catch {
      setStatus({ conectado: false, email: null })
      setPendentes({ futuros: 0, todos: 0, futurosNaoPagos: 0, todosNaoPagos: 0 })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregar()
  }, [carregar, refreshToken])

  const conectar = async () => {
    setActionLoading(true)
    try {
      const { url } = await calendarService.obterUrlGoogle()
      window.location.href = url
    } catch {
      toastRef.current.error('Não consegui abrir o Google. Tenta de novo?')
      setActionLoading(false)
    }
  }

  const desconectar = async () => {
    setActionLoading(true)
    try {
      await calendarService.desconectarGoogle()
      setStatus((prev) => {
        const next = { conectado: false, email: prev?.email ?? null }
        onStatusChangeRef.current?.(next)
        return next
      })
      toastRef.current.success('Google Agenda desconectado.')
      await carregar()
    } catch {
      toastRef.current.error('Não foi possível desconectar o Google Agenda.')
    } finally {
      setActionLoading(false)
    }
  }

  const conectado = Boolean(status?.conectado)
  const antigos = pendentes.todos ?? 0

  return (
    <>
      <Button variant="outline" leftIcon={<CalendarDays size={18} />} loading={loading} onClick={() => setAberta(true)}>
        Google Agenda
        <span className={`cal-google__luz cal-google__luz--${conectado ? 'on' : 'off'}`} />
        <span className="sr-only">{conectado ? ', conectado' : ', não conectado'}</span>
      </Button>

      <Modal
        isOpen={aberta}
        onClose={() => setAberta(false)}
        size="md"
        capa={{
          titulo: 'Google Agenda',
          texto: conectado ? 'Seus lembretes também aparecem lá.' : 'Veja seus lembretes na agenda do celular.',
          cor: 'azul',
          desenho: <CalendarioRepete />,
        }}
      >
        <CorpoDaJanela
          rodape={
            conectado ? (
              <>
                <Button variant="outline" onClick={desconectar} loading={actionLoading}>
                  Desconectar
                </Button>
                {antigos > 0 ? (
                  <Button
                    disabled={actionLoading}
                    onClick={() => {
                      setAberta(false)
                      onOpenResync?.(pendentes)
                    }}
                  >
                    Enviar anteriores ({antigos})
                  </Button>
                ) : null}
              </>
            ) : (
              <Button onClick={conectar} loading={actionLoading}>
                Conectar
              </Button>
            )
          }
        >
          <p className="cal-google__texto">
            {conectado
              ? `Conectado${status?.email ? ` com ${status.email}` : ''}. Lembrete novo vai sozinho pra lá.`
              : 'O Google vai pedir sua permissão. Eu crio um calendário chamado Pulso e só mexo nele.'}
          </p>
          {conectado && antigos > 0 ? (
            <p className="cal-google__texto">
              {antigos === 1 ? 'Tem 1 lembrete' : `Tem ${antigos} lembretes`} de antes da conexão que ainda não foi
              enviado.
            </p>
          ) : null}
        </CorpoDaJanela>
      </Modal>
    </>
  )
}
