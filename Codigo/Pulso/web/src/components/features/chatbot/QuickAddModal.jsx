import { useEffect } from 'react'
import { X, Zap } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { useChatbot } from '@/hooks/useChatbot.js'
import * as chatbotService from '@/services/chatbotService.js'
import { TITULO_LANCAMENTO_RAPIDO } from '@/utils/chatbotUtils.js'
import { ChatPanel } from './ChatPanel.jsx'

/**
 * Lançamento rápido do Dashboard (RF-139): o mesmo motor do chat, numa janela só. O texto vira uma
 * prévia que só é gravada no "Confirmar". As trocas ficam numa conversa fixa ("Lançamentos rápidos")
 * para não encher o histórico.
 */
function Conteudo({ onMudouDados, onFechar }) {
  const chat = useChatbot({ comLista: false })
  const { usarConversa } = chat

  // Reaproveita a conversa de lançamentos rápidos se já existir; senão ela nasce no primeiro envio.
  useEffect(() => {
    let cancelado = false
    chatbotService
      .listarConversas()
      .then((conversas) => {
        const existente = conversas.find((c) => c.titulo === TITULO_LANCAMENTO_RAPIDO)
        if (existente && !cancelado) usarConversa(existente.id)
      })
      .catch(() => {})
    return () => {
      cancelado = true
    }
  }, [usarConversa])

  const aoEnviar = async (texto) => {
    if (!chat.conversaId) {
      try {
        const nova = await chatbotService.criarConversa({ titulo: TITULO_LANCAMENTO_RAPIDO })
        usarConversa(nova.id)
      } catch {
        // Sem a conversa fixa, o envio cria uma conversa comum: não bloqueia o lançamento.
      }
    }
    return chat.enviar(texto)
  }

  return (
    <>
      <header className="chat-quick__header">
        <h2 className="chat-quick__title">
          <Zap size={18} aria-hidden /> Lançamento rápido
        </h2>
        <IconButton variant="ghost" size="sm" ariaLabel="Fechar" icon={<X size={18} />} onClick={onFechar} />
      </header>
      <p className="chat-muted chat-quick__hint">
        Escreva como falaria: &quot;gastei 45 no almoço&quot; ou &quot;recebi 1500 de salário&quot;. Você confere antes de registrar.
      </p>
      <ChatPanel
        chat={{ ...chat, enviar: aoEnviar }}
        onMudouDados={onMudouDados}
        apenasUltimaTroca
        placeholder='Ex.: gastei 45 no almoço'
      />
    </>
  )
}

export function QuickAddModal({ isOpen, onClose, onMudouDados }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" className="chat-quick">
      {isOpen ? <Conteudo onMudouDados={onMudouDados} onFechar={onClose} /> : null}
    </Modal>
  )
}
