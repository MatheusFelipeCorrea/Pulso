import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Maximize2, MessageCircle, MessageSquarePlus, X } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { useChatbot } from '@/hooks/useChatbot.js'
import { EVENTO_DADOS_ATUALIZADOS } from '@/utils/chatbotUtils.js'
import { ChatPanel } from './ChatPanel.jsx'

function PainelFlutuante({ aberto, onFechar }) {
  // Montado só depois da primeira abertura (evita chamadas à API em toda página) e mantido para guardar a conversa.
  const chat = useChatbot({ comLista: false })
  return (
    <section
      className={`chat-launcher__panel${aberto ? ' chat-launcher__panel--open' : ''}`}
      role="dialog"
      aria-label="Assistente Pulso"
      aria-hidden={!aberto}
    >
      <header className="chat-launcher__header">
        <strong>Assistente Pulso</strong>
        <span className="chat-launcher__tools">
          <Tooltip position="bottom" content="Nova conversa">
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel="Nova conversa"
              icon={<MessageSquarePlus size={16} />}
              onClick={chat.novaConversa}
            />
          </Tooltip>
          <Tooltip position="bottom" content="Abrir em tela cheia">
            <Link className="chat-launcher__expand" to="/chatbot" onClick={onFechar} aria-label="Abrir em tela cheia">
              <Maximize2 size={16} aria-hidden />
            </Link>
          </Tooltip>
          <IconButton
            variant="ghost"
            size="sm"
            ariaLabel="Fechar assistente"
            icon={<X size={16} />}
            onClick={onFechar}
          />
        </span>
      </header>
      <ChatPanel chat={chat} onMudouDados={() => window.dispatchEvent(new Event(EVENTO_DADOS_ATUALIZADOS))} />
    </section>
  )
}

/** Botão flutuante que abre o assistente em qualquer tela do app (some na própria tela do chat). */
export function ChatLauncher() {
  const { pathname } = useLocation()
  const [aberto, setAberto] = useState(false)
  const [jaAbriu, setJaAbriu] = useState(false)

  if (pathname === '/chatbot') return null

  const alternar = () => {
    setJaAbriu(true)
    setAberto((atual) => !atual)
  }

  return (
    <div className="chat-launcher">
      {jaAbriu ? <PainelFlutuante aberto={aberto} onFechar={() => setAberto(false)} /> : null}
      <Tooltip position="left" content={aberto ? 'Fechar assistente' : 'Falar com o assistente'}>
        <button
          type="button"
          className="chat-launcher__fab"
          onClick={alternar}
          aria-label={aberto ? 'Fechar assistente' : 'Abrir assistente'}
          aria-expanded={aberto}
        >
          {aberto ? <X size={24} aria-hidden /> : <MessageCircle size={24} aria-hidden />}
        </button>
      </Tooltip>
    </div>
  )
}
