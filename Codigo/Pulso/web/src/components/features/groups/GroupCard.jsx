import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, LogOut, Trash2, UserPlus } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { AvatarGroup } from '@/design-system/components/data-display/Avatar/AvatarGroup.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { Cartaz } from '@/components/tela/Cartaz.jsx'
import { formatGroupActivity } from '@/utils/groupFormat.js'
import { aparenciaDoGrupo, nomeNoGrupo, quantasPessoas } from './aparencia.js'

export function GroupCard({ grupo, onInvite, onDelete, onLeave }) {
  const { cena, foto } = aparenciaDoGrupo(grupo)
  const [semFoto, setSemFoto] = useState(null)
  const admin = grupo.meuPapel === 'ADMIN'
  const membros = grupo.membrosPreview ?? []

  return (
    <Cartaz
      as="li"
      claro
      cena={cena}
      foto={semFoto === foto ? null : foto}
      onFotoErro={() => setSemFoto(foto)}
      nome={grupo.nome}
      selo={admin ? 'Você cuida' : null}
      canto={
        <span className="cartaz__acoes">
          <Tooltip content="Chamar gente" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Convidar pra ${grupo.nome}`}
              icon={<UserPlus size={18} />}
              onClick={() => onInvite?.(grupo)}
            />
          </Tooltip>
          {admin ? (
            <Tooltip content="Excluir grupo" bare>
              <IconButton
                variant="ghost"
                size="sm"
                ariaLabel={`Excluir ${grupo.nome}`}
                icon={<Trash2 size={18} />}
                onClick={() => onDelete?.(grupo)}
              />
            </Tooltip>
          ) : (
            <Tooltip content="Sair do grupo" bare>
              <IconButton
                variant="ghost"
                size="sm"
                ariaLabel={`Sair de ${grupo.nome}`}
                icon={<LogOut size={18} />}
                onClick={() => onLeave?.(grupo)}
              />
            </Tooltip>
          )}
        </span>
      }
      rodape={
        <Link className="viagem__abrir" to={`/groups/${grupo.id}`}>
          Abrir<span className="sr-only"> {grupo.nome}</span>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      }
    >
      {grupo.descricao ? <p className="cartaz__dica">{grupo.descricao}</p> : null}
      <div className="grupo-gente">
        <AvatarGroup
          avatars={membros.map((m) => ({ id: m.id, name: nomeNoGrupo(m), src: m.urlAvatar }))}
          max={4}
          size="sm"
        />
        <span>{quantasPessoas(grupo.quantidadeMembros ?? membros.length)}</span>
      </div>
      <p className="cartaz__dica grupo-mexeram">Mexeram {formatGroupActivity(grupo.ultimaAtividade).toLowerCase()}</p>
    </Cartaz>
  )
}
