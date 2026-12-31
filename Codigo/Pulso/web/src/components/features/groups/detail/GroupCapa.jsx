import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ImagePlus, LogOut, Pencil, Trash2, UserPlus } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { AvatarGroup } from '@/design-system/components/data-display/Avatar/AvatarGroup.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { Cena } from '@/components/illustrations/Cena.jsx'
import { aparenciaDoGrupo, nomeNoGrupo, quantasPessoas } from '../aparencia.js'

export function GroupCapa({ grupo, isAdmin, onInvite, onEdit, onChangeImage, onDelete, onLeave }) {
  const { cena, foto } = aparenciaDoGrupo(grupo)
  const [semFoto, setSemFoto] = useState(null)
  const membros = grupo.membros ?? []
  return (
    <>
      <header className="viagem-tela__topo">
        <Link to="/groups" className="voltar">
          <ArrowLeft size={18} aria-hidden="true" />
          Grupos
        </Link>
        <div className="grupo-acoes">
          <Button leftIcon={<UserPlus size={18} />} onClick={onInvite}>
            Convidar
          </Button>
          {isAdmin ? (
            <>
              <Tooltip content="Editar grupo" position="bottom" bare>
                <IconButton variant="outline" ariaLabel="Editar grupo" icon={<Pencil size={18} />} onClick={onEdit} />
              </Tooltip>
              <Tooltip content="Excluir grupo" position="bottom" bare>
                <IconButton
                  variant="outline"
                  ariaLabel="Excluir grupo"
                  icon={<Trash2 size={18} />}
                  onClick={onDelete}
                />
              </Tooltip>
            </>
          ) : null}
          <Tooltip content="Sair do grupo" position="bottom" bare>
            <IconButton variant="outline" ariaLabel="Sair do grupo" icon={<LogOut size={18} />} onClick={onLeave} />
          </Tooltip>
        </div>
      </header>
      <section className="viagem-capa grupo-capa">
        <div className="viagem-capa__texto">
          <h1>{grupo.nome}</h1>
          <p>{grupo.descricao || quantasPessoas(membros.length)}</p>
          <div className="viagem-capa__dias grupo-gente">
            <AvatarGroup
              avatars={membros.map((m) => ({ id: m.id, name: nomeNoGrupo(m), src: m.urlAvatar }))}
              max={6}
              size="md"
            />
            <span>{quantasPessoas(membros.length)}</span>
          </div>
        </div>
        <div className="viagem-capa__cena">
          {foto && semFoto !== foto ? (
            <img src={foto} alt="" referrerPolicy="no-referrer" onError={() => setSemFoto(foto)} />
          ) : (
            <Cena id={cena} />
          )}
          {isAdmin ? (
            <button type="button" className="grupo-capa__foto" onClick={onChangeImage}>
              <ImagePlus size={18} aria-hidden="true" />
              Trocar foto
            </button>
          ) : null}
        </div>
      </section>
    </>
  )
}
