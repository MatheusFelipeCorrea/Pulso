import { MessageSquarePlus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { agruparConversas } from '@/utils/chatbotUtils.js'

/** Histórico estilo ChatGPT: conversas agrupadas por data, com renomear e excluir. */
export function ConversationList({ conversas, carregando, ativaId, onSelecionar, onNova, onRenomear, onExcluir }) {
  const grupos = agruparConversas(conversas)

  return (
    <nav className="chat-conversations" aria-label="Conversas">
      <Button fullWidth leftIcon={<MessageSquarePlus size={18} />} onClick={onNova}>
        Nova conversa
      </Button>

      {carregando ? (
        <div className="chat-conversations__loading" aria-busy>
          <Skeleton variant="card" height={40} />
          <Skeleton variant="card" height={40} />
        </div>
      ) : null}

      {!carregando && conversas.length === 0 ? (
        <p className="chat-muted chat-conversations__empty">
          Suas conversas aparecem aqui e ficam salvas por 30 dias sem atividade.
        </p>
      ) : null}

      {grupos.map((grupo) => (
        <section key={grupo.id} className="chat-conversations__group" aria-label={grupo.rotulo}>
          <h3 className="chat-conversations__label">{grupo.rotulo}</h3>
          <ul>
            {grupo.itens.map((conversa) => (
              <li
                key={conversa.id}
                className={`chat-conversations__item${conversa.id === ativaId ? ' chat-conversations__item--active' : ''}`}
              >
                <button
                  type="button"
                  className="chat-conversations__title"
                  onClick={() => onSelecionar(conversa.id)}
                  aria-current={conversa.id === ativaId ? 'true' : undefined}
                >
                  {conversa.titulo}
                </button>
                <span className="chat-conversations__tools">
                  <IconButton
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Renomear conversa ${conversa.titulo}`}
                    icon={<Pencil size={14} />}
                    onClick={() => onRenomear(conversa)}
                  />
                  <IconButton
                    variant="ghost"
                    size="sm"
                    ariaLabel={`Excluir conversa ${conversa.titulo}`}
                    icon={<Trash2 size={14} />}
                    onClick={() => onExcluir(conversa)}
                  />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}
