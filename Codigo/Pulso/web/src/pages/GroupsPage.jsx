import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Ticket } from 'lucide-react'
import { DeleteGroupModal } from '@/components/features/groups/DeleteGroupModal.jsx'
import { GroupCard } from '@/components/features/groups/GroupCard.jsx'
import { GroupFormModal } from '@/components/features/groups/GroupFormModal.jsx'
import { InviteGroupModal } from '@/components/features/groups/InviteGroupModal.jsx'
import { JoinGroupModal } from '@/components/features/groups/JoinGroupModal.jsx'
import { LeaveGroupModal } from '@/components/features/groups/LeaveGroupModal.jsx'
import { Pessoas } from '@/components/illustrations/desenhos/Pessoas.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import * as grupoService from '@/services/grupoService.js'

export default function GroupsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()
  const toastRef = useRef(toast)
  // eslint-disable-next-line react-hooks/refs -- ref lida/atualizada no render de forma intencional (padrão latest-ref)
  toastRef.current = toast

  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(true)
  const [falhou, setFalhou] = useState(false)

  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)

  const [joinOpen, setJoinOpen] = useState(false)
  const [joinSeed, setJoinSeed] = useState('')

  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteGrupo, setInviteGrupo] = useState(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [leaveOpen, setLeaveOpen] = useState(false)
  const [leaveTarget, setLeaveTarget] = useState(null)
  const [leaving, setLeaving] = useState(false)

  const recarregar = useCallback(async (signal) => {
    setLoading(true)
    try {
      const data = await grupoService.listarGrupos({ signal })
      setGrupos(data ?? [])
      setFalhou(false)
    } catch {
      if (!signal?.aborted) setFalhou(true)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    recarregar(controller.signal)
    return () => controller.abort()
  }, [recarregar])

  useEffect(() => {
    const convite = searchParams.get('convite')
    if (!convite) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setJoinSeed(convite)
    setJoinOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  const copyToClipboard = async (text, successMessage = 'Código copiado') => {
    try {
      await navigator.clipboard.writeText(text)
      toastRef.current.success(successMessage)
    } catch {
      toastRef.current.error('Não consegui copiar')
    }
  }

  const handleCreate = async ({ nome, descricao, imagemFile }) => {
    setCreating(true)
    try {
      const grupo = await grupoService.criarGrupo({ nome, descricao })
      setCreateOpen(false)
      if (imagemFile) {
        // o grupo já existe: a foto falhar não pode fazer a pessoa criar outro igual
        await grupoService
          .enviarImagemGrupo(grupo.id, imagemFile)
          .catch(() => toastRef.current.error('O grupo tá criado, mas a foto não foi. Tenta de novo dentro dele.'))
      }
      toastRef.current.success('Grupo criado')
      await recarregar()
      await openInvite(grupo)
    } finally {
      setCreating(false)
    }
  }

  const openInvite = async (grupo) => {
    try {
      const detalhe = await grupoService.buscarGrupo(grupo.id)
      setInviteGrupo(detalhe)
      setInviteOpen(true)
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Não consegui abrir o convite')
    }
  }

  const openJoin = (seed = '') => {
    setJoinSeed(seed)
    setJoinOpen(true)
  }

  const abrirExcluir = (grupo) => {
    setDeleteTarget(grupo)
    setDeleteOpen(true)
  }

  const abrirSair = (grupo) => {
    setLeaveTarget(grupo)
    setLeaveOpen(true)
  }

  const confirmarSair = async () => {
    if (!leaveTarget) return
    setLeaving(true)
    try {
      await grupoService.sairDoGrupo(leaveTarget.id)
      toastRef.current.success('Você saiu do grupo')
      setLeaveOpen(false)
      setLeaveTarget(null)
      await recarregar()
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Não consegui sair do grupo')
    } finally {
      setLeaving(false)
    }
  }

  const confirmarExcluir = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await grupoService.excluirGrupo(deleteTarget.id)
      toastRef.current.success('Grupo excluído')
      setDeleteOpen(false)
      setDeleteTarget(null)
      await recarregar()
    } catch (err) {
      toastRef.current.error(err.response?.data?.message ?? 'Não consegui excluir')
    } finally {
      setDeleting(false)
    }
  }

  const criar = () => setCreateOpen(true)

  return (
    <Tela
      titulo="Grupos"
      acoes={
        <>
          <Button variant="outline" leftIcon={<Ticket size={18} />} onClick={() => openJoin()}>
            Entrar com código
          </Button>
          <Button leftIcon={<Plus size={18} />} onClick={criar}>
            Novo grupo
          </Button>
        </>
      }
    >
      {falhou && !grupos.length ? (
        <ErrorState
          title="Não consegui abrir seus grupos"
          message="Eles tão aí, foi só a busca que falhou."
          onRetry={() => recarregar()}
        />
      ) : loading && !grupos.length ? (
        <div className="cartazes">
          <Skeleton variant="card" height={320} />
          <Skeleton variant="card" height={320} />
          <Skeleton variant="card" height={320} />
        </div>
      ) : grupos.length ? (
        <ul className="cartazes">
          {grupos.map((grupo) => (
            <GroupCard key={grupo.id} grupo={grupo} onInvite={openInvite} onDelete={abrirExcluir} onLeave={abrirSair} />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Junta a galera"
          description="Viagem, presente, churrasco. Cada um põe a sua parte e todo mundo vê quanto falta. O que é só seu continua só seu."
          desenho={<Pessoas />}
          action={{ label: 'Criar grupo', onClick: criar, leftIcon: <Plus size={18} /> }}
          secondaryAction={{ label: 'Entrar com código', onClick: () => openJoin(), leftIcon: <Ticket size={18} /> }}
        />
      )}

      <GroupFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        loading={creating}
      />

      <JoinGroupModal
        open={joinOpen}
        initialCodigo={joinSeed}
        onClose={() => setJoinOpen(false)}
        onJoined={() => recarregar()}
      />

      <InviteGroupModal
        open={inviteOpen}
        grupo={inviteGrupo}
        onClose={() => setInviteOpen(false)}
        onCopyCode={(text, message) => copyToClipboard(text, message ?? 'Código copiado')}
      />

      <DeleteGroupModal
        open={deleteOpen}
        grupo={deleteTarget}
        onClose={() => {
          setDeleteOpen(false)
          setDeleteTarget(null)
        }}
        onConfirm={confirmarExcluir}
        loading={deleting}
      />

      <LeaveGroupModal
        open={leaveOpen}
        grupo={leaveTarget}
        onClose={() => {
          setLeaveOpen(false)
          setLeaveTarget(null)
        }}
        onConfirm={confirmarSair}
        loading={leaving}
      />
    </Tela>
  )
}
