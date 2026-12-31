import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { agruparConversas, buscarConversas } from '@/utils/chatbotUtils.js'

/** Conversas guardadas, por data, com busca, renomear e excluir. */
export function ConversationList({ conversas, carregando, ativaId, onSelecionar, onNova, onRenomear, onExcluir }) {
  const [busca, setBusca] = useState('')
  const achadas = buscarConversas(conversas, busca)

  return (
    <nav className="chat-conversas" aria-label="Conversas">
      <Button variant="secondary" fullWidth leftIcon={<Plus size={18} />} onClick={onNova}>
        Nova conversa
      </Button>
      {conversas.length > 5 ? (
        <InputSearch aria-label="Buscar conversa" placeholder="Buscar conversa" value={busca} onChange={setBusca} />
      ) : null}
      <div className="chat-conversas__lista">
        {carregando ? (
          <div className="chat-conversas__espera" aria-busy>
            <Skeleton height={44} />
            <Skeleton height={44} />
          </div>
        ) : !conversas.length ? (
          <p className="ds-dica">O que a gente conversar fica guardado aqui.</p>
        ) : !achadas.length ? (
          <p className="ds-dica">Nenhuma conversa com esse nome.</p>
        ) : null}
        {agruparConversas(achadas).map((grupo) => (
          <section key={grupo.id} aria-label={grupo.rotulo}>
            <h2>{grupo.rotulo}</h2>
            <ul>
              {grupo.itens.map((conversa) => (
                <li key={conversa.id} className={conversa.id === ativaId ? 'chat-conversas__aberta' : undefined}>
                  <button
                    type="button"
                    className="chat-conversas__nome"
                    onClick={() => onSelecionar(conversa.id)}
                    aria-current={conversa.id === ativaId ? 'true' : undefined}
                  >
                    {conversa.titulo}
                  </button>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    tooltip="Renomear"
                    ariaLabel={`Renomear conversa ${conversa.titulo}`}
                    icon={<Pencil size={16} />}
                    onClick={() => onRenomear(conversa)}
                  />
                  <IconButton
                    variant="ghost"
                    size="sm"
                    tooltip="Excluir"
                    ariaLabel={`Excluir conversa ${conversa.titulo}`}
                    icon={<Trash2 size={16} />}
                    onClick={() => onExcluir(conversa)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="ds-dica">Somem depois de 30 dias paradas.</p>
    </nav>
  )
}
