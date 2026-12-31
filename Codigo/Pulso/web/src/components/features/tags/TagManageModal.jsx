import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { EmptyState } from '@/design-system/components/feedback/EmptyState/EmptyState.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import * as tagService from '@/services/tagService.js'
import { TagFormModal } from './TagFormModal.jsx'
import { Caderno } from '@/components/illustrations/desenhos/Caderno.jsx'

const TAG_COLOR = '#7C3AED'

export function TagManageModal({ open, onClose, onChanged }) {
  const toast = useToast()
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const carregar = useCallback(async () => {
    setLoading(true)
    try {
      const lista = await tagService.listarTags()
      setTags(lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao carregar tags')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    carregar()
  }, [open, carregar])

  const abrirNova = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const handleSalvar = async ({ nome }) => {
    setSubmitting(true)
    try {
      if (editing) {
        await tagService.editarTag(editing.id, { nome })
        toast.success('Tag atualizada!')
      } else {
        await tagService.criarTag(nome)
        toast.success('Tag criada!')
      }
      setFormOpen(false)
      setEditing(null)
      await carregar()
      onChanged?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar tag')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const handleExcluir = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await tagService.excluirTag(deleteTarget.id)
      toast.success('Tag excluída!')
      setDeleteTarget(null)
      await carregar()
      onChanged?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir tag')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Modal
        isOpen={open}
        onClose={onClose}
        size="lg"
        capa={{
          titulo: 'Tags',
          texto: 'Etiquetas pra juntar transações do seu jeito.',
          cor: 'ciano',
          desenho: <Caderno />,
        }}
      >
        <CorpoDaJanela
          rodape={
            tags.length ? (
              <Button leftIcon={<Plus size={18} />} onClick={abrirNova}>
                Nova tag
              </Button>
            ) : null
          }
        >
          {loading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} height={58} />)
          ) : tags.length === 0 ? (
            <EmptyState
              title="Nenhuma tag ainda"
              description="Servem pra juntar e achar transações rapidinho."
              action={{ label: 'Criar primeira tag', onClick: abrirNova }}
            />
          ) : (
            <ul>
              {tags.map((item) => (
                <Linha
                  key={item.id}
                  as="li"
                  icone={<Tile cor={item.cor || TAG_COLOR}>{resolveBadgeIcon(item.icone ?? 'Tag', { size: 18 })}</Tile>}
                  nome={item.nome}
                >
                  <IconButton
                    variant="ghost"
                    ariaLabel={`Editar ${item.nome}`}
                    icon={<Pencil size={18} />}
                    onClick={() => {
                      setEditing(item)
                      setFormOpen(true)
                    }}
                  />
                  <IconButton
                    variant="ghost"
                    ariaLabel={`Excluir ${item.nome}`}
                    icon={<Trash2 size={18} />}
                    onClick={() => setDeleteTarget(item)}
                  />
                </Linha>
              ))}
            </ul>
          )}
        </CorpoDaJanela>
      </Modal>

      <TagFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSalvar}
        submitting={submitting}
        tag={editing}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleExcluir}
        title="Excluir tag?"
        message={
          deleteTarget
            ? `A tag "${deleteTarget.nome}" será removida. Transações antigas mantêm o histórico, mas a tag deixa de aparecer nos filtros.`
            : ''
        }
        confirmLabel="Excluir"
        variant="danger"
        loading={deleting}
      />
    </>
  )
}
