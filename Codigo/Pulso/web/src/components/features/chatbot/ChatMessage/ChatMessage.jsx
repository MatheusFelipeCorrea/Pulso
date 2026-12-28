import { Bot, Wand2 } from 'lucide-react'
import { Badge } from '@/design-system/components/data-display/Badge/Badge.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { horaDaMensagem } from '@/utils/chatbotUtils.js'
import { renderizarMarkdown } from '@/utils/chatMarkdown.jsx'
import { TransactionPreviewCard } from '../cards/TransactionPreviewCard.jsx'
import { ActionPreviewCard } from '../cards/ActionPreviewCard.jsx'
import { DebtSummaryCard } from '../cards/DebtSummaryCard.jsx'
import { SimulationCard } from '../cards/SimulationCard.jsx'
import { VideoSuggestions } from '../cards/VideoSuggestions.jsx'

// Prévias montadas pelo servidor trazem descrições do usuário: vão como texto literal.
const TIPOS_DE_PREVIA = new Set(['lancamentos', 'aporte', 'lembrete'])

/** Uma mensagem do chat. O texto do assistente interpreta um Markdown curto; nada vira HTML. */
export function ChatMessage({
  mensagem,
  processando,
  processandoIds,
  desfazivel,
  onConfirmarLancamentos,
  onDescartar,
  onDesfazer,
  onConfirmarAcao,
}) {
  const doUsuario = mensagem.papel === 'user'
  const meta = mensagem.metadados
  const ocupado = processando === mensagem.id || Boolean(processandoIds?.has(mensagem.id))
  const textoLiteral = doUsuario || TIPOS_DE_PREVIA.has(meta?.tipo)

  return (
    <li
      className={`chat-message chat-message--${doUsuario ? 'user' : 'assistant'}${meta?.tipo === 'recusa' ? ' chat-message--refusal' : ''}`}
    >
      {doUsuario ? null : (
        <span className="chat-message__avatar" aria-hidden>
          <Bot size={18} />
        </span>
      )}
      <div className="chat-message__content">
        <div className={`chat-bubble${mensagem.temporaria ? ' chat-bubble--pending' : ''}`}>
          {textoLiteral ? (
            <p className="chat-bubble__text">{mensagem.conteudo}</p>
          ) : (
            <div className="chat-bubble__text chat-bubble__text--md">{renderizarMarkdown(mensagem.conteudo)}</div>
          )}
        </div>

        {meta?.tipo === 'lancamentos' ? (
          <TransactionPreviewCard
            mensagem={mensagem}
            ocupado={ocupado}
            desfazivel={desfazivel}
            onConfirmar={onConfirmarLancamentos}
            onDescartar={onDescartar}
            onDesfazer={onDesfazer}
          />
        ) : null}
        {meta?.tipo === 'aporte' || meta?.tipo === 'lembrete' ? (
          <ActionPreviewCard
            mensagem={mensagem}
            ocupado={ocupado}
            onConfirmar={onConfirmarAcao}
            onDescartar={onDescartar}
          />
        ) : null}
        {meta?.tipo === 'consulta' ? <DebtSummaryCard dividas={meta.dividas} /> : null}
        {meta?.tipo === 'simulacao' ? <SimulationCard simulacao={meta.simulacao} /> : null}
        {meta?.tipo === 'conteudo' ? <VideoSuggestions videos={meta.videos} links={meta.links} /> : null}

        <div className="chat-message__meta">
          <span>{horaDaMensagem(mensagem.criadoEm)}</span>
          {meta?.limitado ? (
            <Tooltip
              position="top"
              content="A IA está indisponível agora, então respondi com regras simples. Os números continuam sendo os seus."
            >
              <Badge variant="neutral" size="sm" icon={<Wand2 size={12} />}>
                Modo limitado
              </Badge>
            </Tooltip>
          ) : null}
        </div>
      </div>
    </li>
  )
}
