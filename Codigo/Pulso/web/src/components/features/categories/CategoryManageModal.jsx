import { useCallback, useEffect, useMemo, useState } from 'react'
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
import * as categoryService from '@/services/categoryService.js'
import { CategoryFormModal } from './CategoryFormModal.jsx'
import { CaixaAberta } from '@/components/illustrations/desenhos/CaixaAberta.jsx'

export function CategoryManageModal({ open, onClose, onChanged, tipoInicial = 'DESPESA' }) {
  const toast = useToast()
  const [categorias, setCategorias] = useState([])
  const [icones, setIcones] = useState([])
  const [cores, setCores] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const personalizadas = useMemo(
    () => categorias.filter((c) => !c.padrao).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
    [categorias]
  )

  const carregar = useCallback(async () => {
    setLoading(true)
    try {
      const [lista, meta] = await Promise.all([
        categoryService.listarCategorias(),
        categoryService.listarIconesCategoria(),
      ])
      setCategorias(lista)
      setIcones(meta.icones ?? [])
      setCores(meta.cores ?? [])
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao carregar categorias')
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

  const handleSalvar = async (payload) => {
    setSubmitting(true)
    try {
      if (editing) {
        await categoryService.atualizarCategoria(editing.id, payload)
        toast.success('Categoria atualizada!')
      } else {
        await categoryService.criarCategoria(payload)
        toast.success('Categoria criada!')
      }
      setFormOpen(false)
      setEditing(null)
      await carregar()
      onChanged?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao salvar categoria')
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  const handleExcluir = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await categoryService.removerCategoria(deleteTarget.id)
      toast.success('Categoria excluída!')
      setDeleteTarget(null)
      await carregar()
      onChanged?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Erro ao excluir categoria')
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
          titulo: 'Suas categorias',
          texto: 'Com o ícone e a cor que você quiser.',
          cor: 'indigo',
          desenho: <CaixaAberta />,
        }}
      >
        <CorpoDaJanela
          rodape={
            personalizadas.length ? (
              <Button leftIcon={<Plus size={18} />} onClick={abrirNova}>
                Nova categoria
              </Button>
            ) : null
          }
        >
          {loading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} height={58} />)
          ) : personalizadas.length === 0 ? (
            <EmptyState
              title="Nenhuma categoria sua ainda"
              description="As do Pulso já estão valendo. Cria as suas pra organizar do seu jeito."
              action={{ label: 'Criar primeira categoria', onClick: abrirNova }}
            />
          ) : (
            <ul>
              {personalizadas.map((item) => (
                <Linha
                  key={item.id}
                  as="li"
                  icone={<Tile cor={item.cor}>{resolveBadgeIcon(item.icone ?? 'Tag', { size: 18 })}</Tile>}
                  nome={item.nome}
                  apoio={item.tipo === 'RECEITA' ? 'Receita' : 'Despesa'}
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
          {personalizadas.length ? (
            <p className="ds-dica">As do Pulso não aparecem aqui, mas continuam valendo.</p>
          ) : null}
        </CorpoDaJanela>
      </Modal>

      <CategoryFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSalvar}
        submitting={submitting}
        categoria={editing}
        tipoPadrao={tipoInicial}
        icones={icones}
        cores={cores}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleExcluir}
        title="Excluir categoria?"
        message={
          deleteTarget
            ? `A categoria "${deleteTarget.nome}" será removida. Transações que a usam impedem a exclusão.`
            : ''
        }
        confirmLabel="Excluir"
        variant="danger"
        loading={deleting}
      />
    </>
  )
}
