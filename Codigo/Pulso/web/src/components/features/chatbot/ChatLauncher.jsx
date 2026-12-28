import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Maximize2, MessageCircle, MessageSquarePlus, X } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { useChatbot } from '@/hooks/useChatbot.js'
import { EVENTO_DADOS_ATUALIZADOS } from '@/utils/chatbotUtils.js'
import { ChatPanel } from './ChatPanel.jsx'

const CHAVE_OCULTO = 'pulso:assistente-oculto'

const lerOculto = () => {
  try {
    return window.localStorage.getItem(CHAVE_OCULTO) === '1'
  } catch {
    return false
  }
}

const gravarOculto = (oculto) => {
  try {
    if (oculto) window.localStorage.setItem(CHAVE_OCULTO, '1')
    else window.localStorage.removeItem(CHAVE_OCULTO)
  } catch {
    // localStorage indisponível: a escolha vale só nesta visita
  }
}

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
              tooltip={false}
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
      <ChatPanel
        chat={chat}
        placeholder="Pergunte algo..."
        onMudouDados={() => window.dispatchEvent(new Event(EVENTO_DADOS_ATUALIZADOS))}
      />
    </section>
  )
}

/**
 * Botão flutuante do assistente: aparece só no Dashboard.
 * Pode ser ocultado; a escolha fica guardada e um atalho discreto traz o botão de volta.
 */
export function ChatLauncher() {
  const { pathname } = useLocation()
  const [aberto, setAberto] = useState(false)
  const [jaAbriu, setJaAbriu] = useState(false)
  const [oculto, setOculto] = useState(lerOculto)

  if (pathname !== '/dashboard') return null

  const definirOculto = (valor) => {
    setOculto(valor)
    gravarOculto(valor)
    if (valor) setAberto(false)
  }

  const alternar = () => {
    setJaAbriu(true)
    setAberto((atual) => !atual)
  }

  if (oculto) {
    return (
      <div className="chat-launcher">
        <Tooltip position="left" content="Mostrar o assistente">
          <button
            type="button"
            className="chat-launcher__restore"
            onClick={() => definirOculto(false)}
            aria-label="Mostrar o assistente"
          >
            <MessageCircle size={16} aria-hidden />
            Assistente
          </button>
        </Tooltip>
      </div>
    )
  }

  return (
    <div className="chat-launcher">
      {jaAbriu ? <PainelFlutuante aberto={aberto} onFechar={() => setAberto(false)} /> : null}
      <div className={`chat-launcher__dock${aberto ? ' chat-launcher__dock--open' : ''}`}>
        {aberto ? (
          <Tooltip position="left" content="Fechar assistente">
            <button
              type="button"
              className="chat-launcher__fab chat-launcher__fab--open"
              onClick={alternar}
              aria-label="Fechar assistente"
              aria-expanded={aberto}
            >
              <X size={22} aria-hidden />
            </button>
          </Tooltip>
        ) : (
          <div className="chat-launcher__pill">
            <Tooltip position="left" content="Falar com o assistente">
              <button
                type="button"
                className="chat-launcher__fab"
                onClick={alternar}
                aria-label="Abrir assistente"
                aria-expanded={aberto}
              >
                <MessageCircle size={20} aria-hidden />
                <span>Assistente</span>
              </button>
            </Tooltip>
            <Tooltip position="top" content="Ocultar o assistente">
              <button
                type="button"
                className="chat-launcher__hide"
                aria-label="Ocultar o assistente"
                onClick={() => definirOculto(true)}
              >
                <X size={16} aria-hidden />
              </button>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  )
}
