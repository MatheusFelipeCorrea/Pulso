import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Maximize2, MessageSquarePlus, X } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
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

// Sai da frente enquanto a pessoa rola a página para baixo, para não cobrir o conteúdo.
function useRolandoParaBaixo() {
  const [descendo, setDescendo] = useState(false)

  useEffect(() => {
    let anterior = 0
    const aoRolar = (evento) => {
      const alvo = evento.target === document ? document.documentElement : evento.target
      if (!alvo || alvo.scrollHeight - alvo.clientHeight < 200) return
      const atual = alvo.scrollTop
      if (Math.abs(atual - anterior) < 8) return
      setDescendo(atual > anterior && atual > 120)
      anterior = atual
    }
    document.addEventListener('scroll', aoRolar, true)
    return () => document.removeEventListener('scroll', aoRolar, true)
  }, [])

  return descendo
}

function PainelFlutuante({ aberto, onFechar }) {
  // Montado só depois da primeira abertura (evita chamadas à API em toda página) e mantido para guardar a conversa.
  const chat = useChatbot({ comLista: false })
  return (
    <section
      className={`chat-launcher__panel${aberto ? ' chat-launcher__panel--open' : ''}`}
      role="dialog"
      aria-label="Pulsinho"
      aria-hidden={!aberto}
      inert={!aberto}
    >
      <header className="chat-launcher__header">
        <strong>
          <Pulsinho tamanho={34} parado />
          Pulsinho
        </strong>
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
        placeholder="Pergunta algo"
        onMudouDados={() => window.dispatchEvent(new Event(EVENTO_DADOS_ATUALIZADOS))}
      />
    </section>
  )
}

/**
 * Pulsinho flutuante: conversa com o assistente em qualquer tela.
 * No celular quem abre é a barra de baixo (`comBotao={false}`).
 * Dá para esconder o botão; a escolha fica guardada e uma aba na borda traz de volta.
 */
export function ChatLauncher({ aberto, onAberto, comBotao = true }) {
  const { pathname } = useLocation()
  const [jaAbriu, setJaAbriu] = useState(false)
  const [oculto, setOculto] = useState(lerOculto)
  const rolandoParaBaixo = useRolandoParaBaixo()

  const definirOculto = (valor) => {
    setOculto(valor)
    gravarOculto(valor)
    if (valor) onAberto(false)
  }

  // montado só depois da primeira abertura
  if (aberto && !jaAbriu) setJaAbriu(true)
  // na tela cheia o painel fecha de vez, senão reabriria vazio na tela seguinte
  const naTelaCheia = pathname === '/chatbot'
  useEffect(() => {
    if (naTelaCheia && aberto) onAberto(false)
  }, [naTelaCheia, aberto, onAberto])
  if (naTelaCheia) return null

  return (
    <div className={`chat-launcher${rolandoParaBaixo && !aberto ? ' chat-launcher--recolhido' : ''}`}>
      {jaAbriu ? <PainelFlutuante aberto={aberto} onFechar={() => onAberto(false)} /> : null}
      {comBotao && oculto && !aberto ? (
        <Tooltip position="left" content="Mostrar o Pulsinho" bare>
          <button
            type="button"
            className="chat-launcher__aba"
            onClick={() => definirOculto(false)}
            aria-label="Mostrar o Pulsinho"
          >
            <Pulsinho tamanho={24} parado />
          </button>
        </Tooltip>
      ) : null}
      {comBotao && (!oculto || aberto) ? (
        <div className="chat-launcher__doca">
          <Tooltip position="left" content={aberto ? 'Fechar' : 'Falar com o Pulsinho'} bare>
            <button
              type="button"
              className="chat-launcher__fab"
              onClick={() => onAberto(!aberto)}
              aria-label={aberto ? 'Fechar conversa' : 'Falar com o Pulsinho'}
              aria-expanded={aberto}
            >
              {aberto ? <X size={24} aria-hidden /> : <Pulsinho tamanho={50} parado />}
            </button>
          </Tooltip>
          {aberto ? null : (
            <button
              type="button"
              className="chat-launcher__esconder"
              onClick={() => definirOculto(true)}
              aria-label="Esconder o Pulsinho"
            >
              <X size={13} strokeWidth={3} aria-hidden />
            </button>
          )}
        </div>
      ) : null}
    </div>
  )
}
