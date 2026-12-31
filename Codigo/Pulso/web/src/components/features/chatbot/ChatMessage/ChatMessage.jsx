import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { cn } from '@/design-system/utils/cn.js'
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
    <li className={cn('chat-fala', doUsuario && 'chat-fala--minha')}>
      {doUsuario ? null : <Pulsinho tamanho={38} parado />}
      <div className="chat-fala__corpo">
        <div className={cn('chat-balao', mensagem.temporaria && 'chat-balao--indo')}>
          <span className="sr-only">{doUsuario ? 'Você: ' : 'Pulsinho: '}</span>
          {textoLiteral ? <p>{mensagem.conteudo}</p> : renderizarMarkdown(mensagem.conteudo)}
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

        <small>
          {horaDaMensagem(mensagem.criadoEm)}
          {meta?.limitado ? '. Respondi no modo simples, a IA tá fora agora. Os números são os seus.' : ''}
        </small>
      </div>
    </li>
  )
}
