import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SpinnerDots } from '@/design-system/components/feedback/Spinner/SpinnerDots.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { ChangeGroupImageModal } from '@/components/features/groups/ChangeGroupImageModal.jsx'
import { CreateGroupGoalsModal } from '@/components/features/groups/CreateGroupGoalsModal.jsx'
import { DeleteGroupModal } from '@/components/features/groups/DeleteGroupModal.jsx'
import { EditGroupModal } from '@/components/features/groups/EditGroupModal.jsx'
import { GroupContributionModal } from '@/components/features/groups/GroupContributionModal.jsx'
import { InviteGroupModal } from '@/components/features/groups/InviteGroupModal.jsx'
import { LeaveGroupModal } from '@/components/features/groups/LeaveGroupModal.jsx'
import { ManageGroupMembersModal } from '@/components/features/groups/ManageGroupMembersModal.jsx'
import { UnlinkGroupTripModal } from '@/components/features/groups/UnlinkGroupTripModal.jsx'
import { TripFormModal } from '@/components/features/trips/TripFormModal.jsx'
import { TripExpenseFormModal } from '@/components/features/trips/TripExpenseFormModal.jsx'
import { DeleteTripExpenseModal } from '@/components/features/trips/DeleteTripExpenseModal.jsx'
import { GroupDetailChatCard } from '@/components/features/groups/detail/GroupDetailChatCard.jsx'
import { GroupDetailGoalCard } from '@/components/features/groups/detail/GroupDetailGoalCard.jsx'
import { GroupDetailHeader } from '@/components/features/groups/detail/GroupDetailHeader.jsx'
import { GroupDetailMembersCard } from '@/components/features/groups/detail/GroupDetailMembersCard.jsx'
import { GroupDetailTripCard } from '@/components/features/groups/detail/GroupDetailTripCard.jsx'
import * as grupoService from '@/services/grupoService.js'
import * as moedaService from '@/services/moedaService.js'
import * as viagemService from '@/services/viagemService.js'
import { getSocket } from '@/services/socketClient.js'
import { useGroupChatRoom, useSocketConnected, useSocketEvent } from '@/hooks/useRealtime.js'
import { getGroupTripTotalInCurrency, mesclarMensagensChat } from '@/utils/groupDetailUtils.js'

const TYPING_TTL_MS = 4000

export default function GroupDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [grupo, setGrupo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [tripOpen, setTripOpen] = useState(false)
  const [goalsOpen, setGoalsOpen] = useState(false)
  const [contributionOpen, setContributionOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [tripSubmitting, setTripSubmitting] = useState(false)
  const [tripEditOpen, setTripEditOpen] = useState(false)
  const [tripEditSubmitting, setTripEditSubmitting] = useState(false)
  const [unlinkTripOpen, setUnlinkTripOpen] = useState(false)
  const [unlinkingTrip, setUnlinkingTrip] = useState(false)
  const [tripCatalog, setTripCatalog] = useState([])
  const [viagensUsuario, setViagensUsuario] = useState([])
  const [goalsSubmitting, setGoalsSubmitting] = useState(false)
  const [contributionSubmitting, setContributionSubmitting] = useState(false)
  const [imageOpen, setImageOpen] = useState(false)
  const [imageSubmitting, setImageSubmitting] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editSubmitting, setEditSubmitting] = useState(false)
  const [manageOpen, setManageOpen] = useState(false)
  const [manageLoadingId, setManageLoadingId] = useState(null)
  const [selectedMetaId, setSelectedMetaId] = useState(null)
  const [expenseOpen, setExpenseOpen] = useState(false)
  const [expenseTarget, setExpenseTarget] = useState(null)
  const [expenseSubmitting, setExpenseSubmitting] = useState(false)
  const [deleteExpenseOpen, setDeleteExpenseOpen] = useState(false)
  const [deleteExpenseTarget, setDeleteExpenseTarget] = useState(null)
  const [deletingExpense, setDeletingExpense] = useState(false)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [chatMensagens, setChatMensagens] = useState([])
  const [chatPagina, setChatPagina] = useState(1)
  const [chatPaginas, setChatPaginas] = useState(1)
  const [loadingOlderChat, setLoadingOlderChat] = useState(false)
  const [digitando, setDigitando] = useState([])
  const [tripRate, setTripRate] = useState({ moeda: null, bid: null })

  const carregar = useCallback(async (signal) => {
    setLoading(true)
    try {
      const data = await grupoService.buscarGrupo(id, { signal })
      setGrupo(data)
    } catch (err) {
      if (!signal?.aborted) {
        toastRef.current.error(err.response?.data?.message ?? 'Grupo não encontrado')
        navigate('/groups', { replace: true })
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregar(controller.signal)
    return () => controller.abort()
  }, [carregar])

  // PULSO-TASK-234 (PRD-11): cotação da moeda da viagem do grupo para a conversão aproximada
  // no modal de pretensão; falha não quebra a tela (PULSO-TASK-214).
  const moedaViagemGrupo = String(grupo?.viagem?.moeda || 'BRL').toUpperCase()
  const temViagemGrupo = Boolean(grupo?.viagem)
  useEffect(() => {
    if (!temViagemGrupo || moedaViagemGrupo === 'BRL') return undefined
    let ativo = true
    const buscarCotacao = async () => {
      let bid = null
      try {
        const rates = await moedaService.listarCotacoes([moedaViagemGrupo])
        const valor = Number(rates?.cotacoes?.[0]?.bid)
        bid = Number.isFinite(valor) && valor > 0 ? valor : null
      } catch {
        bid = null
      }
      if (ativo) setTripRate({ moeda: moedaViagemGrupo, bid })
    }
    buscarCotacao()
    return () => {
      ativo = false
    }
  }, [temViagemGrupo, moedaViagemGrupo])
  const tripRateBid =
    moedaViagemGrupo === 'BRL' ? 1 : tripRate.moeda === moedaViagemGrupo ? tripRate.bid : null

  const realtimeConectado = useSocketConnected()

  const recarregarGrupoSilencioso = useCallback(async () => {
    try {
      const data = await grupoService.buscarGrupo(id)
      setGrupo(data)
    } catch {
      // atualização silenciosa
    }
  }, [id])

  // PULSO-TASK-181 (BUG-23): o ack do chat:join era ignorado; agora só sai do polling com a sala confirmada.
  // useEffect(() => {
  //   if (!id || !realtimeConectado) return undefined
  //   const socket = getSocket()
  //   socket.emit('chat:join', { grupoId: id })
  //   return () => {
  //     socket.emit('chat:leave', { grupoId: id })
  //   }
  // }, [id, realtimeConectado])
  const salaRealtimeAtiva = useGroupChatRoom(id, realtimeConectado)

  useSocketEvent('group:updated', (payload) => {
    if (payload?.grupoId === id) recarregarGrupoSilencioso()
  })

  useSocketEvent('chat:message', (payload) => {
    if (payload?.grupoId !== id || !payload.mensagem) return
    setChatMensagens((prev) => mesclarMensagensChat(prev, [payload.mensagem]))
    setDigitando((prev) => prev.filter((item) => item.usuarioId !== payload.mensagem.usuarioId))
  })

  useSocketEvent('chat:typing', (payload) => {
    if (payload?.grupoId !== id) return
    setDigitando((prev) => {
      const outros = prev.filter((item) => item.usuarioId !== payload.usuarioId)
      return payload.digitando
        ? [...outros, { usuarioId: payload.usuarioId, nome: payload.nome, ate: Date.now() + TYPING_TTL_MS }]
        : outros
    })
  })

  useEffect(() => {
    if (digitando.length === 0) return undefined
    const timer = setTimeout(() => {
      setDigitando((prev) => prev.filter((item) => item.ate > Date.now()))
    }, TYPING_TTL_MS)
    return () => clearTimeout(timer)
  }, [digitando])

  const handleTyping = useCallback(() => {
    if (!salaRealtimeAtiva) return
    getSocket().emit('chat:typing', { grupoId: id, digitando: true })
  }, [id, salaRealtimeAtiva])

  useEffect(() => {
    if (!id || loading || salaRealtimeAtiva) return undefined

    const interval = setInterval(recarregarGrupoSilencioso, 30000)
    return () => clearInterval(interval)
  }, [id, loading, salaRealtimeAtiva, recarregarGrupoSilencioso])

  const applyGrupo = (data) => {
    setGrupo(data)
    setChatMensagens(data.mensagens ?? [])
  }

  const handleModoDivisaoChange = async (modo) => {
    const modoAnterior = grupo?.modoDivisao ?? 'PRETENSAO'
    if (modoAnterior === modo) return

    setGrupo((prev) => (prev ? { ...prev, modoDivisao: modo } : prev))
    try {
      await grupoService.atualizarModoDivisaoGrupo(id, modo)
    } catch (err) {
      setGrupo((prev) => (prev ? { ...prev, modoDivisao: modoAnterior } : prev))
      toastRef.current.error(err.response?.data?.message ?? 'Não foi possível salvar o modo de divisão')
    }
  }

  useEffect(() => {
    if (!id) return undefined

    const syncChat = async () => {
      try {
        const data = await grupoService.listarMensagensGrupo(id, { pagina: 1, limite: 20 })
        const recentes = data.mensagens ?? []
        setChatMensagens((prev) => mesclarMensagensChat(prev, recentes))
        setChatPaginas((prev) => Math.max(data.paginas ?? 1, prev))
      } catch {
        // silencioso
      }
    }

    syncChat()
    if (salaRealtimeAtiva) return undefined

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') syncChat()
    }, 3000)
    return () => clearInterval(interval)
  }, [id, salaRealtimeAtiva])

  const carregarMensagensAntigas = async () => {
    if (loadingOlderChat || chatPagina >= chatPaginas) return
    setLoadingOlderChat(true)
    try {
      const nextPage = chatPagina + 1
      const data = await grupoService.listarMensagensGrupo(id, { pagina: nextPage, limite: 20 })
      setChatMensagens((prev) => [...(data.mensagens ?? []), ...prev])
      setChatPagina(nextPage)
      setChatPaginas(data.paginas ?? chatPaginas)
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao carregar mensagens')
    } finally {
      setLoadingOlderChat(false)
    }
  }

  const copyCode = async (text, message = 'Código copiado!') => {
    try {
      await navigator.clipboard.writeText(text)
      toastRef.current.success(message)
    } catch {
      toastRef.current.error('Não foi possível copiar')
    }
  }

  const handleEditGroup = async (payload) => {
    setEditSubmitting(true)
    try {
      const data = await grupoService.editarGrupo(id, payload)
      applyGrupo(data)
      setEditOpen(false)
      toastRef.current.success('Grupo atualizado!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao atualizar grupo')
      throw err
    } finally {
      setEditSubmitting(false)
    }
  }

  const handleRemoveMember = async (usuarioId) => {
    setManageLoadingId(usuarioId)
    try {
      await grupoService.removerMembroGrupo(id, usuarioId)
      const data = await grupoService.buscarGrupo(id)
      applyGrupo(data)
      toastRef.current.success('Membro removido.')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao remover membro')
      throw err
    } finally {
      setManageLoadingId(null)
    }
  }

  const handleChangeMemberRole = async (usuarioId, papel) => {
    setManageLoadingId(usuarioId)
    try {
      const data = await grupoService.alterarPapelMembroGrupo(id, usuarioId, papel)
      applyGrupo(data)
      toastRef.current.success(papel === 'ADMIN' ? 'Novo administrador definido.' : 'Papel atualizado.')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao alterar papel')
      throw err
    } finally {
      setManageLoadingId(null)
    }
  }

  const handleRegenerateCode = async () => {
    try {
      const data = await grupoService.renovarCodigoConviteGrupo(id)
      applyGrupo(data)
      toastRef.current.success('Novo código de convite gerado!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao renovar código')
    }
  }

  const metasAtivas =
    grupo?.metasLista?.filter((m) => m.status === 'ATIVA') ??
    (grupo?.meta?.status === 'ATIVA' ? [grupo.meta] : [])

  const openContribution = (metaId) => {
    setSelectedMetaId(
      metaId ?? metasAtivas[0]?.id ?? grupo?.meta?.primaryMetaId ?? grupo?.meta?.id ?? null
    )
    setContributionOpen(true)
  }

  const tripModalOpen = tripOpen || tripEditOpen

  useEffect(() => {
    if (!tripModalOpen) return undefined

    let active = true

    Promise.all([moedaService.obterCatalogo(), viagemService.listarViagens()])
      .then(([catalogData, viagensData]) => {
        if (!active) return
        setTripCatalog(catalogData.moedas ?? [])
        setViagensUsuario(viagensData ?? [])
      })
      .catch(() => {
        if (!active) {
          setTripCatalog([])
          setViagensUsuario([])
        }
      })

    return () => {
      active = false
    }
  }, [tripModalOpen])

  const handleEditTrip = async (payload) => {
    setTripEditSubmitting(true)
    try {
      const data = await grupoService.editarViagemGrupo(id, {
        destino: payload.destino,
        destinoMeta: payload.destinoMeta ?? undefined,
        moeda: payload.moeda,
        dataPrevista: payload.dataPrevista,
      })
      applyGrupo(data)
      setTripEditOpen(false)
      toastRef.current.success('Viagem do grupo atualizada!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao atualizar viagem')
      throw err
    } finally {
      setTripEditSubmitting(false)
    }
  }

  const confirmUnlinkTrip = async () => {
    setUnlinkingTrip(true)
    try {
      const data = await grupoService.desvincularViagemGrupo(id)
      applyGrupo(data)
      setUnlinkTripOpen(false)
      setTripEditOpen(false)
      toastRef.current.success('Viagem desvinculada do grupo.')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao desvincular viagem')
    } finally {
      setUnlinkingTrip(false)
    }
  }

  const handleLinkTrip = async (payload) => {
    setTripSubmitting(true)
    try {
      const data = await grupoService.criarViagemGrupo(id, {
        viagemId: payload.viagemId ?? undefined,
        destino: payload.destino,
        destinoMeta: payload.destinoMeta ?? undefined,
        moeda: payload.moeda,
        dataPrevista: payload.dataPrevista,
      })
      applyGrupo(data)
      setTripOpen(false)
      toastRef.current.success('Viagem vinculada ao grupo!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao vincular viagem')
      throw err
    } finally {
      setTripSubmitting(false)
    }
  }

  const handleChangeImage = async ({ urlImagem, file }) => {
    setImageSubmitting(true)
    try {
      const data = file
        ? await grupoService.enviarImagemGrupo(id, file)
        : await grupoService.editarGrupo(id, { urlImagem })
      applyGrupo(data)
      setImageOpen(false)
      toastRef.current.success(
        file || urlImagem ? 'Foto do grupo atualizada!' : 'Foto da viagem restaurada!'
      )
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao atualizar imagem')
      throw err
    } finally {
      setImageSubmitting(false)
    }
  }

  const handleCreateGoals = async (metas) => {
    setGoalsSubmitting(true)
    try {
      const data = await grupoService.criarMetasGrupo(id, metas)
      applyGrupo(data)
      setGoalsOpen(false)
      toastRef.current.success(metas.length === 1 ? 'Meta criada!' : 'Metas criadas!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao criar metas')
      throw err
    } finally {
      setGoalsSubmitting(false)
    }
  }

  const openNewExpense = () => {
    if (!grupo?.viagem) {
      toastRef.current.info('Vincule uma viagem ao grupo antes de adicionar pretensões.')
      return
    }
    setExpenseTarget(null)
    setExpenseOpen(true)
  }

  const openEditExpense = (despesa) => {
    setExpenseTarget(despesa)
    setExpenseOpen(true)
  }

  const openDeleteExpense = (despesa) => {
    setDeleteExpenseTarget(despesa)
    setDeleteExpenseOpen(true)
  }

  const handleExpenseSubmit = async (payload) => {
    setExpenseSubmitting(true)
    try {
      const data = expenseTarget
        ? await grupoService.editarDespesaViagemGrupo(id, expenseTarget.id, payload)
        : await grupoService.criarDespesaViagemGrupo(id, payload)

      applyGrupo(data)
      setExpenseOpen(false)
      setExpenseTarget(null)
      toastRef.current.success(expenseTarget ? 'Pretensão atualizada!' : 'Pretensão adicionada!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Não foi possível salvar a pretensão')
      throw err
    } finally {
      setExpenseSubmitting(false)
    }
  }

  const confirmDeleteExpense = async () => {
    if (!deleteExpenseTarget) return

    setDeletingExpense(true)
    try {
      const data = await grupoService.excluirDespesaViagemGrupo(id, deleteExpenseTarget.id)
      applyGrupo(data)
      setDeleteExpenseOpen(false)
      setDeleteExpenseTarget(null)
      setExpenseOpen(false)
      setExpenseTarget(null)
      toastRef.current.success('Pretensão removida!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao excluir pretensão')
    } finally {
      setDeletingExpense(false)
    }
  }

  const handleContribution = async (payload) => {
    const metaId = payload.metaId ?? selectedMetaId ?? grupo?.meta?.primaryMetaId ?? grupo?.meta?.id
    if (!metaId) return

    setContributionSubmitting(true)
    try {
      const data = await grupoService.registrarAporteGrupo(id, metaId, {
        valor: payload.valor,
        data: payload.data,
      })
      applyGrupo(data)
      setContributionOpen(false)
      toastRef.current.success('Aporte registrado!')
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao registrar aporte')
      throw err
    } finally {
      setContributionSubmitting(false)
    }
  }

  const handleSendMessage = async (conteudo) => {
    setSendingMessage(true)
    try {
      const data = await grupoService.enviarMensagemGrupo(id, { conteudo })
      applyGrupo(data)
      setChatMensagens(data.mensagens ?? [])
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao enviar mensagem')
      throw err
    } finally {
      setSendingMessage(false)
    }
  }

  const confirmarExcluir = async () => {
    if (!grupo) return
    setDeleting(true)
    try {
      await grupoService.excluirGrupo(grupo.id)
      toastRef.current.success('Grupo excluído!')
      navigate('/groups', { replace: true })
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao excluir grupo')
    } finally {
      setDeleting(false)
    }
  }

  const confirmarSair = async () => {
    if (!grupo) return
    setLeaving(true)
    try {
      await grupoService.sairDoGrupo(grupo.id)
      toastRef.current.success('Você saiu do grupo.')
      navigate('/groups', { replace: true })
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Erro ao sair do grupo')
    } finally {
      setLeaving(false)
    }
  }

  if (loading) {
    return (
      <div className="group-detail-page group-detail-page--loading">
        <SpinnerDots center label="Carregando grupo..." />
      </div>
    )
  }

  if (!grupo) return null

  const isAdmin = grupo.meuPapel === 'ADMIN'

  return (
    <div className="group-detail-page">
      <GroupDetailHeader
        grupo={grupo}
        onCopyCode={copyCode}
        onChangeImage={() => setImageOpen(true)}
        onEdit={() => setEditOpen(true)}
        isAdmin={isAdmin}
        onDelete={() => setDeleteOpen(true)}
        onLeave={() => setLeaveOpen(true)}
      />

      <div className="group-detail-page__grid">
        <GroupDetailMembersCard
          grupo={grupo}
          onInvite={() => setInviteOpen(true)}
          onManage={() => setManageOpen(true)}
        />
        <GroupDetailTripCard
          grupoId={grupo.id}
          viagem={grupo.viagem}
          membros={grupo.membros}
          modoDivisao={grupo.modoDivisao}
          onModoDivisaoChange={handleModoDivisaoChange}
          onLinkTrip={() => setTripOpen(true)}
          onAddExpense={openNewExpense}
          onEditExpense={openEditExpense}
          onEditTrip={() => setTripEditOpen(true)}
          isAdmin={isAdmin}
        />
        <GroupDetailGoalCard
          meta={grupo.meta}
          metasLista={grupo.metasLista}
          membros={grupo.membros}
          onCreateGoal={() => setGoalsOpen(true)}
          onContribute={openContribution}
          canAddMeta={metasAtivas.length < 5}
          isAdmin={isAdmin}
        />
        <GroupDetailChatCard
          mensagens={chatMensagens}
          digitando={digitando.map((item) => item.nome)}
          onTyping={handleTyping}
          onSend={handleSendMessage}
          sending={sendingMessage}
          hasOlder={chatPagina < chatPaginas}
          onLoadOlder={carregarMensagensAntigas}
          loadingOlder={loadingOlderChat}
        />
      </div>

      <InviteGroupModal
        open={inviteOpen}
        grupo={grupo}
        onClose={() => setInviteOpen(false)}
        onCopyCode={copyCode}
        isAdmin={isAdmin}
        onRegenerateCode={handleRegenerateCode}
      />

      <TripFormModal
        open={tripOpen}
        onClose={() => setTripOpen(false)}
        onSubmit={handleLinkTrip}
        grupo={grupo}
        groupMode
        catalog={tripCatalog}
        existingTrips={viagensUsuario}
        submitting={tripSubmitting}
      />

      {isAdmin && grupo.viagem ? (
        <TripFormModal
          open={tripEditOpen}
          onClose={() => setTripEditOpen(false)}
          onSubmit={handleEditTrip}
          onDelete={() => setUnlinkTripOpen(true)}
          viagem={grupo.viagem}
          grupo={grupo}
          groupMode
          catalog={tripCatalog}
          submitting={tripEditSubmitting}
        />
      ) : null}

      <UnlinkGroupTripModal
        open={unlinkTripOpen}
        onClose={() => setUnlinkTripOpen(false)}
        viagem={grupo.viagem}
        onConfirm={confirmUnlinkTrip}
        loading={unlinkingTrip}
      />

      <TripExpenseFormModal
        open={expenseOpen}
        onClose={() => {
          setExpenseOpen(false)
          setExpenseTarget(null)
        }}
        viagem={grupo.viagem}
        despesa={expenseTarget}
        /* PULSO-TASK-234 (PRD-11): valor digitado na moeda da viagem do grupo; preview no total
           local (antes: totalAtual={grupo.viagem?.totalGrupo ?? 0}). */
        valueCurrency={moedaViagemGrupo}
        rateBid={tripRateBid}
        totalAtual={getGroupTripTotalInCurrency(grupo.viagem)}
        previewTotalLabel="Total do grupo com esta pretensão:"
        onSubmit={handleExpenseSubmit}
        onDelete={expenseTarget ? () => openDeleteExpense(expenseTarget) : undefined}
        submitting={expenseSubmitting}
      />

      <DeleteTripExpenseModal
        open={deleteExpenseOpen}
        onClose={() => {
          setDeleteExpenseOpen(false)
          setDeleteExpenseTarget(null)
        }}
        despesa={deleteExpenseTarget}
        onConfirm={confirmDeleteExpense}
        loading={deletingExpense}
      />

      <CreateGroupGoalsModal
        open={goalsOpen}
        grupo={grupo}
        slotsRestantes={5 - metasAtivas.length}
        onClose={() => setGoalsOpen(false)}
        onSubmit={handleCreateGoals}
        loading={goalsSubmitting}
      />

      <GroupContributionModal
        open={contributionOpen}
        grupo={grupo}
        metasAtivas={metasAtivas}
        selectedMetaId={selectedMetaId}
        onMetaChange={setSelectedMetaId}
        onClose={() => setContributionOpen(false)}
        onSubmit={handleContribution}
        loading={contributionSubmitting}
      />

      <EditGroupModal
        open={editOpen}
        grupo={grupo}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditGroup}
        loading={editSubmitting}
      />

      <ManageGroupMembersModal
        open={manageOpen}
        grupo={grupo}
        onClose={() => setManageOpen(false)}
        onRemoveMember={handleRemoveMember}
        onChangeRole={handleChangeMemberRole}
        loadingId={manageLoadingId}
      />

      <ChangeGroupImageModal
        open={imageOpen}
        grupo={grupo}
        onClose={() => setImageOpen(false)}
        onSubmit={handleChangeImage}
        loading={imageSubmitting}
      />

      <DeleteGroupModal
        open={deleteOpen}
        grupo={grupo}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmarExcluir}
        loading={deleting}
      />

      <LeaveGroupModal
        open={leaveOpen}
        grupo={grupo}
        onClose={() => setLeaveOpen(false)}
        onConfirm={confirmarSair}
        loading={leaving}
      />
    </div>
  )
}
