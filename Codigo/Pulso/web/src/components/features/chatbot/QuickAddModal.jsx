import { useCallback, useEffect, useRef } from 'react'
import { X, Zap } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { useChatbot } from '@/hooks/useChatbot.js'
import * as chatbotService from '@/services/chatbotService.js'
import { TITULO_LANCAMENTO_RAPIDO, validarFoto } from '@/utils/chatbotUtils.js'
import { ChatPanel } from './ChatPanel.jsx'

/**
 * Lançamento rápido do Dashboard (RF-139): o mesmo motor do chat, numa janela só. O texto vira uma
 * prévia que só é gravada no "Confirmar". As trocas ficam numa conversa fixa ("Lançamentos rápidos")
 * para não encher o histórico.
 */
function Conteudo({ onMudouDados, onFechar }) {
  const chat = useChatbot({ comLista: false })
  const { usarConversa } = chat

  const buscaRef = useRef(null)
  const conversaFixaRef = useRef(null)

  // Reaproveita a conversa de lançamentos rápidos se já existir; senão ela nasce no primeiro envio.
  const buscarExistente = useCallback(() => {
    buscaRef.current ??= chatbotService
      .listarConversas()
      .then((conversas) => conversas.find((c) => c.titulo === TITULO_LANCAMENTO_RAPIDO)?.id ?? null)
      .catch(() => null)
    return buscaRef.current
  }, [])

  useEffect(() => {
    buscarExistente()
  }, [buscarExistente])

  // Uma única promessa para texto e cupom, para envios seguidos não criarem conversas duplicadas.
  const garantirConversa = () => {
    conversaFixaRef.current ??= (async () => {
      try {
        const id =
          (await buscarExistente()) ?? (await chatbotService.criarConversa({ titulo: TITULO_LANCAMENTO_RAPIDO })).id
        usarConversa(id)
        return id
      } catch {
        // Sem a conversa fixa, o envio cria uma conversa comum: não bloqueia o lançamento.
        return null
      }
    })()
    return conversaFixaRef.current
  }

  const aoEnviar = async (texto) => {
    if (String(texto ?? '').trim()) await garantirConversa()
    return chat.enviar(texto)
  }

  const aoEnviarCupom = async (arquivo) => {
    if (!validarFoto(arquivo)) await garantirConversa()
    return chat.enviarCupom(arquivo)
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
        chat={{ ...chat, enviar: aoEnviar, enviarCupom: aoEnviarCupom }}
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
