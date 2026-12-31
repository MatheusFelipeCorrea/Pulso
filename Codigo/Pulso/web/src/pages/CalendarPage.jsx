import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { isSameDay, isSameMonth, parseISO, startOfMonth } from 'date-fns'
import { Plus } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { CalendarInsightCard } from '@/components/features/calendar/CalendarInsightCard.jsx'
import { CalendarProximos } from '@/components/features/calendar/CalendarProximos.jsx'
import { EscolherMes } from '@/components/tela/EscolherMes.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { CalendarMonthGrid, dateToApiKey } from '@/components/features/calendar/CalendarMonthGrid.jsx'
import { CalendarDayPanel } from '@/components/features/calendar/CalendarDayPanel.jsx'
import { UpcomingReminders } from '@/components/features/calendar/UpcomingReminders.jsx'
import { ReminderFormModal } from '@/components/features/calendar/ReminderFormModal.jsx'
import { GoogleCalendarBanner } from '@/components/features/calendar/GoogleCalendarBanner.jsx'
import { GoogleResyncModal } from '@/components/features/calendar/GoogleResyncModal.jsx'
import * as calendarService from '@/services/calendarService.js'
import * as reminderService from '@/services/reminderService.js'
import { deleteReminderMessage } from '@/utils/confirmDeleteMessages.js'
import { getReminderSaveFeedback, reminderHasPayment } from '@/utils/reminderUtils.js'

export default function CalendarPage() {
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast
  const googleConnectHandledRef = useRef(false)
  const googleErrorHandledRef = useRef(false)

  const [searchParams, setSearchParams] = useSearchParams()

  const [periodo, setPeriodo] = useState(() => {
    const now = new Date()

    const y = now.getFullYear()

    const m = String(now.getMonth() + 1).padStart(2, '0')

    return `${y}-${m}`
  })

  const [visaoMes, setVisaoMes] = useState(null)

  const [falhouMes, setFalhouMes] = useState(false)
  const [loadingMes, setLoadingMes] = useState(true)

  const [selectedDate, setSelectedDate] = useState(() => new Date())

  const [detalheDia, setDetalheDia] = useState(null)

  const [loadingDia, setLoadingDia] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)

  const [editingReminder, setEditingReminder] = useState(null)

  const [submitting, setSubmitting] = useState(false)

  const [googleBannerRefresh, setGoogleBannerRefresh] = useState(0)

  const [googleConnected, setGoogleConnected] = useState(false)

  const [resyncModalOpen, setResyncModalOpen] = useState(false)

  const [resyncPendentes, setResyncPendentes] = useState({
    futuros: 0,
    todos: 0,
    futurosNaoPagos: 0,
    todosNaoPagos: 0,
  })

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deletingReminder, setDeletingReminder] = useState(false)

  // RN-100 (PULSO-TASK-192): padrão só lembretes futuros; o toggle traz vencidos e pagos.
  const [incluirHistorico, setIncluirHistorico] = useState(false)

  const monthDate = useMemo(() => parseISO(`${periodo}-01T12:00:00`), [periodo])

  const carregarMes = useCallback(
    async (signal) => {
      setLoadingMes(true)

      try {
        const data = await calendarService.obterVisaoMes(periodo, { signal, incluirHistorico })

        setVisaoMes({ ...data, periodo })
        setFalhouMes(false)
      } catch (err) {
        if (signal?.aborted || err.code === 'ERR_CANCELED') return

        // o mês anterior não pode ficar na tela com o nome deste
        setVisaoMes((atual) => (atual?.periodo === periodo ? atual : null))
        setFalhouMes(true)
        toastRef.current.error(err.response?.data?.message ?? 'Erro ao carregar calendário')
      } finally {
        if (!signal?.aborted) setLoadingMes(false)
      }
    },
    [periodo, incluirHistorico]
  )

  const carregarDia = useCallback(
    async (date, signal) => {
      setLoadingDia(true)

      try {
        const data = await calendarService.obterDetalheDia(dateToApiKey(date), { signal, incluirHistorico })

        setDetalheDia({ ...data, dia: dateToApiKey(date) })
      } catch (err) {
        if (signal?.aborted || err.code === 'ERR_CANCELED') return

        setDetalheDia((atual) => (atual?.dia === dateToApiKey(date) ? atual : null))
        toastRef.current.error(err.response?.data?.message ?? 'Erro ao carregar detalhes do dia')
      } finally {
        if (!signal?.aborted) setLoadingDia(false)
      }
    },
    [incluirHistorico]
  )

  useEffect(() => {
    const controller = new AbortController()

    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregarMes(controller.signal)

    return () => controller.abort()
  }, [carregarMes])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setSelectedDate((current) => {
      if (current && isSameMonth(current, monthDate)) return current

      const today = new Date()

      return isSameMonth(today, monthDate) ? today : startOfMonth(monthDate)
    })
  }, [monthDate])

  useEffect(() => {
    if (!selectedDate) return undefined

    const controller = new AbortController()

    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregarDia(selectedDate, controller.signal)

    return () => controller.abort()
  }, [selectedDate, carregarDia])

  useEffect(() => {
    const mes = searchParams.get('mes')
    if (mes && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
      setPeriodo(mes)
    }

    const data = searchParams.get('data')
    if (data && /^\d{4}-\d{2}-\d{2}$/.test(data)) {
      setPeriodo(data.slice(0, 7))
      setSelectedDate(parseISO(`${data}T12:00:00`))
    }
  }, [searchParams])

  // PULSO-TASK-233: o callback da API volta com `google=error` quando a conexão falha
  // (erro devolvido pelo Google, `state` inválido/reutilizado ou `code` rejeitado).
  useEffect(() => {
    if (searchParams.get('google') !== 'error') {
      googleErrorHandledRef.current = false
      return
    }

    if (googleErrorHandledRef.current) return
    googleErrorHandledRef.current = true

    toastRef.current.error('Não foi possível conectar ao Google Agenda. Tente novamente.')

    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('google')
    setSearchParams(nextParams, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (searchParams.get('google') !== 'connected') {
      googleConnectHandledRef.current = false
      return undefined
    }

    if (googleConnectHandledRef.current) return undefined

    googleConnectHandledRef.current = true

    let cancelled = false

    const confirmarConexaoGoogle = async () => {
      try {
        const status = await calendarService.obterStatusGoogle()

        if (cancelled) return

        setGoogleBannerRefresh((value) => value + 1)

        if (status.conectado) {
          toast.success('Google Agenda conectado com sucesso!')

          try {
            const pendentes = await calendarService.obterPendentesSyncGoogle()
            if (!cancelled && (pendentes.todos ?? 0) > 0) {
              setResyncPendentes(pendentes)
              setResyncModalOpen(true)
            }
          } catch {
            // Conexão ok — sync manual disponível no banner se necessário.
          }

          // eslint-disable-next-line react-hooks/immutability -- chamado no callback assíncrono do efeito, quando recarregarTudo já está declarado
          recarregarTudo()
        } else {
          toast.error('Não foi possível confirmar a conexão com o Google Agenda.')
        }
      } catch {
        if (!cancelled) {
          toast.error('Não foi possível confirmar a conexão com o Google Agenda.')
        }
      } finally {
        if (!cancelled) {
          const nextParams = new URLSearchParams(searchParams)

          nextParams.delete('google')

          setSearchParams(nextParams, { replace: true })
        }
      }
    }

    confirmarConexaoGoogle()

    return () => {
      cancelled = true
    }
  }, [searchParams, setSearchParams])

  const recarregarTudo = async () => {
    await carregarMes()

    if (selectedDate) await carregarDia(selectedDate)
  }

  const handleGoogleStatusChange = useCallback((status) => {
    setGoogleConnected(Boolean(status?.conectado))
  }, [])

  const abrirNovoLembrete = () => {
    setEditingReminder(null)

    setModalOpen(true)
  }

  const abrirEditarLembrete = (lembrete) => {
    setEditingReminder(lembrete)

    setModalOpen(true)
  }

  const handleSalvarLembrete = async (payload) => {
    setSubmitting(true)

    try {
      // PULSO-TASK-191 (BUG-11): o toast segue o `sincronizado` devolvido pela API.
      const lembrete = editingReminder
        ? await reminderService.atualizarLembrete(editingReminder.id, payload)
        : await reminderService.criarLembrete(payload)

      const feedback = getReminderSaveFeedback({
        editing: Boolean(editingReminder),
        requestedSync: Boolean(payload.sincronizarGoogle),
        lembrete,
      })

      if (feedback.type === 'warning') {
        toast.warning(feedback.message)
      } else {
        toast.success(feedback.message)
      }

      setModalOpen(false)

      setEditingReminder(null)

      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar lembrete')

      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const abrirExcluirLembrete = (lembrete) => {
    setDeleteTarget(lembrete)
    setDeleteModalOpen(true)
  }

  const handleConfirmExcluirLembrete = async () => {
    if (!deleteTarget) return

    setDeletingReminder(true)
    try {
      await reminderService.excluirLembrete(deleteTarget.id)
      toast.success('Lembrete excluído')
      setDeleteModalOpen(false)
      setDeleteTarget(null)
      await recarregarTudo()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir lembrete')
    } finally {
      setDeletingReminder(false)
    }
  }

  const handleMarcarPago = async (lembrete) => {
    try {
      await reminderService.marcarComoPago(lembrete.id)

      toast.success(reminderHasPayment(lembrete) ? 'Marcado como pago!' : 'Marcado como feito!')

      await recarregarTudo()
    } catch (err) {
      toast.error(
        err.response?.data?.message ??
          (reminderHasPayment(lembrete) ? 'Erro ao marcar como pago' : 'Erro ao marcar como feito')
      )
    }
  }

  const irPara = (dia) => {
    setSelectedDate(dia)
    setPeriodo(dateToApiKey(dia).slice(0, 7))
  }

  const acoesDoLembrete = {
    onEdit: abrirEditarLembrete,
    onDelete: abrirExcluirLembrete,
    onMarkPaid: handleMarcarPago,
  }

  const acoes = (
    <>
      <GoogleCalendarBanner
        refreshToken={googleBannerRefresh}
        onStatusChange={handleGoogleStatusChange}
        onOpenResync={(pendentes) => {
          setResyncPendentes(pendentes)
          setResyncModalOpen(true)
        }}
      />
      <Button leftIcon={<Plus size={18} />} onClick={abrirNovoLembrete}>
        Novo lembrete
      </Button>
    </>
  )

  const semMes = falhouMes && !visaoMes

  return (
    <Tela titulo="Calendário" acoes={acoes}>
      <GoogleResyncModal
        open={resyncModalOpen}
        onClose={() => setResyncModalOpen(false)}
        pendentes={resyncPendentes}
        onSynced={(resultado, err) => {
          if (err) {
            toast.error(err.response?.data?.message ?? 'Erro ao sincronizar lembretes.')
            return
          }
          if ((resultado?.sincronizados ?? 0) > 0) {
            const parcial = resultado.erros?.length ? ` (${resultado.erros.length} com falha)` : ''
            toast.success(
              `${resultado.sincronizados} lembrete${resultado.sincronizados === 1 ? '' : 's'} sincronizado${resultado.sincronizados === 1 ? '' : 's'} no calendário Pulso!${parcial}`
            )
            setGoogleBannerRefresh((value) => value + 1)
            recarregarTudo()
            return
          }
          if ((resultado?.total ?? 0) === 0) {
            toast.info('Nenhum lembrete encontrado para sincronizar.')
            return
          }
          toast.warning('Nenhum lembrete foi sincronizado. Tente novamente ou reconecte o Google.')
        }}
      />
      {semMes ? (
        <ErrorState
          title="Não consegui abrir o calendário"
          message="Seus lembretes tão guardados, foi só a busca que falhou."
          onRetry={() => carregarMes()}
          loading={loadingMes}
        />
      ) : (
        <CalendarProximos
          items={visaoMes?.proximosVencimentos ?? []}
          loading={!visaoMes}
          selectedDate={selectedDate}
          onSelectDay={irPara}
          onMarkPaid={handleMarcarPago}
        />
      )}

      <div className="duas duas--larga cal-mes">
        <section className="ds-card quadro" aria-label="Mês" aria-busy={loadingMes || undefined}>
          <div className="cal-mes__topo">
            <EscolherMes periodo={periodo} onChange={setPeriodo} futuro />
            {isSameDay(selectedDate, new Date()) ? null : (
              <Button variant="outline" onClick={() => irPara(new Date())}>
                Hoje
              </Button>
            )}
            <Toggle checked={incluirHistorico} onChange={setIncluirHistorico} label="Mostrar vencidos e pagos" />
          </div>
          <CalendarMonthGrid
            monthDate={monthDate}
            selectedDate={selectedDate}
            dias={visaoMes?.dias ?? {}}
            onSelectDay={setSelectedDate}
          />
        </section>

        <CalendarDayPanel
          selectedDate={selectedDate}
          detalhe={detalheDia}
          loading={loadingDia}
          onEditReminder={abrirEditarLembrete}
          onDeleteReminder={abrirExcluirLembrete}
          onMarkPaid={handleMarcarPago}
          onCreateReminder={abrirNovoLembrete}
        />
      </div>

      {visaoMes ? (
        <UpcomingReminders
          items={visaoMes.proximosVencimentos ?? []}
          onCreate={abrirNovoLembrete}
          {...acoesDoLembrete}
        />
      ) : null}

      {semMes ? null : <CalendarInsightCard resumo={visaoMes?.resumo} loading={!visaoMes} monthDate={monthDate} />}

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={handleConfirmExcluirLembrete}
        message={deleteTarget ? deleteReminderMessage(deleteTarget.titulo) : deleteReminderMessage('este lembrete')}
        loading={deletingReminder}
      />
      <ReminderFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)

          setEditingReminder(null)
        }}
        onSubmit={handleSalvarLembrete}
        submitting={submitting}
        lembrete={editingReminder}
        defaultDate={selectedDate ?? new Date()}
        googleConnected={googleConnected}
      />
    </Tela>
  )
}
