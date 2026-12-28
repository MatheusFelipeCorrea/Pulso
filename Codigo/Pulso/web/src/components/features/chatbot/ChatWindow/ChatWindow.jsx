import { useEffect, useRef } from 'react'
import { MessageCircle } from 'lucide-react'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { ErrorState } from '@/design-system/components/feedback/ErrorState/ErrorState.jsx'
import { idDoUltimoLoteDesfazivel } from '@/utils/chatbotUtils.js'
import { ChatMessage } from '../ChatMessage/ChatMessage.jsx'
import { ChatShortcuts } from '../ChatShortcuts.jsx'

function Boasvindas({ atalhos, onAtalho, disabled }) {
  return (
    <div className="chat-welcome">
      <div className="chat-welcome__head">
        <span className="chat-welcome__icon" aria-hidden>
          <MessageCircle size={20} />
        </span>
        <div>
          <h2>Como posso ajudar?</h2>
          <p>
            Pergunte sobre saldo, gastos, orçamento ou metas. Para lançar algo, eu mostro a prévia e só gravo depois do
            Confirmar.
          </p>
        </div>
      </div>
      <ChatShortcuts atalhos={atalhos} onEscolher={onAtalho} disabled={disabled} />
    </div>
  )
}

/** Lista de mensagens com rolagem automática, estado vazio e indicador de "digitando". */
export function ChatWindow({
  mensagens,
  carregando,
  erro,
  enviando,
  processando,
  processandoIds,
  atalhos,
  onAtalho,
  onConfirmarLancamentos,
  onDescartar,
  onDesfazer,
  onConfirmarAcao,
  apenasUltimaTroca = false,
}) {
  const janelaRef = useRef(null)
  const fimRef = useRef(null)
  const visiveis = apenasUltimaTroca ? mensagens.slice(-2) : mensagens
  const desfazivelId = idDoUltimoLoteDesfazivel(mensagens)

  useEffect(() => {
    if (visiveis.length === 0) {
      janelaRef.current?.scrollTo?.({ top: 0 })
      return
    }
    fimRef.current?.scrollIntoView?.({ block: 'end' })
  }, [mensagens.length, enviando, processando, processandoIds, visiveis.length])

  if (carregando) {
    return (
      <div className="chat-window" ref={janelaRef} aria-busy>
        <Skeleton variant="card" height={64} />
        <Skeleton variant="card" height={96} />
      </div>
    )
  }

  if (erro) {
    return (
      <div className="chat-window" ref={janelaRef}>
        <ErrorState variant="inline" title="Não foi possível abrir a conversa" message={erro} />
      </div>
    )
  }

  return (
    <div className="chat-window" ref={janelaRef} role="log" aria-live="polite" aria-label="Conversa com o assistente">
      {visiveis.length === 0 ? <Boasvindas atalhos={atalhos} onAtalho={onAtalho} disabled={enviando} /> : null}
      {visiveis.length > 0 ? (
        <ul className="chat-messages">
          {visiveis.map((mensagem) => (
            <ChatMessage
              key={mensagem.id}
              mensagem={mensagem}
              processando={processando}
              processandoIds={processandoIds}
              desfazivel={mensagem.id === desfazivelId}
              onConfirmarLancamentos={onConfirmarLancamentos}
              onDescartar={onDescartar}
              onDesfazer={onDesfazer}
              onConfirmarAcao={onConfirmarAcao}
            />
          ))}
        </ul>
      ) : null}
      {enviando ? (
        <div className="chat-typing" role="status" aria-label="O assistente está respondendo">
          <span />
          <span />
          <span />
        </div>
      ) : null}
      <div ref={fimRef} />
    </div>
  )
}
