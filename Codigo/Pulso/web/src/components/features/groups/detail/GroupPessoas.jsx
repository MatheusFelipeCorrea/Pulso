import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Crown, UserPlus, X } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { nomeNoGrupo } from '../aparencia.js'

/** Quem está no grupo. Quem cuida dele muda os papéis e tira pessoas aqui mesmo. */
export function GroupPessoas({ grupo, isAdmin, onInvite, onRemoveMember, onChangeRole, loadingId }) {
  const [tirar, setTirar] = useState(null)
  // o aviso do erro aparece na tela do grupo
  const tentar = (acao) => acao.catch(() => {})

  return (
    <>
      <ul className="grupo-pessoas">
        {(grupo.membros ?? []).map((m) => {
          const nome = nomeNoGrupo(m)
          const admin = m.papel === 'ADMIN'
          return (
            <li key={m.id} className="ds-card">
              <Avatar name={nome} src={m.urlAvatar} size="lg" fallback="color" />
              <div>
                <h2>{nome}</h2>
                <p>
                  {admin ? <Crown size={16} aria-hidden="true" /> : null}
                  {admin ? 'Cuida do grupo' : 'Participa'}
                </p>
                {m.entrouEm ? (
                  <small>Entrou em {format(parseISO(m.entrouEm), "d 'de' MMMM", { locale: ptBR })}</small>
                ) : null}
              </div>
              {isAdmin && !m.souEu ? (
                <span className="grupo-pessoas__acoes">
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={loadingId === m.id}
                    aria-label={admin ? `Tirar de admin: ${nome}` : `Virar admin: ${nome}`}
                    onClick={() => tentar(onChangeRole(m.id, admin ? 'MEMBRO' : 'ADMIN'))}
                  >
                    {admin ? 'Tirar de admin' : 'Virar admin'}
                  </Button>
                  <Tooltip content="Tirar do grupo" bare>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      ariaLabel={`Tirar ${nome} do grupo`}
                      icon={<X size={18} />}
                      disabled={loadingId === m.id}
                      onClick={() => setTirar(m)}
                    />
                  </Tooltip>
                </span>
              ) : null}
            </li>
          )
        })}
        <li>
          <button type="button" className="grupo-pessoas__mais" onClick={onInvite}>
            <UserPlus size={24} aria-hidden="true" />
            Chamar mais gente
          </button>
        </li>
      </ul>
      <ConfirmModal
        isOpen={Boolean(tirar)}
        onClose={() => setTirar(null)}
        onConfirm={() => tentar(onRemoveMember(tirar.id).then(() => setTirar(null)))}
        title="Tirar do grupo?"
        message={tirar ? `${nomeNoGrupo(tirar)} deixa de ver as metas, a viagem e a conversa.` : ''}
        confirmLabel="Tirar"
        cancelLabel="Cancelar"
        tone="danger"
        loading={Boolean(tirar) && loadingId === tirar.id}
      />
    </>
  )
}
