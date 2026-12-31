import { useCallback, useEffect, useRef } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { useChatbot } from '@/hooks/useChatbot.js'
import * as chatbotService from '@/services/chatbotService.js'
import { TITULO_LANCAMENTO_RAPIDO, validarFoto } from '@/utils/chatbotUtils.js'
import { ChatPanel } from './ChatPanel.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'

/**
 * Lançamento rápido do Dashboard (RF-139): o mesmo motor do chat, numa janela só. O texto vira uma
 * prévia que só é gravada no "Confirmar". As trocas ficam numa conversa fixa ("Lançamentos rápidos")
 * para não encher o histórico.
 */
function Conteudo({ onMudouDados }) {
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
    <ChatPanel
      chat={{ ...chat, enviar: aoEnviar, enviarCupom: aoEnviarCupom }}
      onMudouDados={onMudouDados}
      apenasUltimaTroca
      placeholder='Ex.: gastei 45 no almoço'
    />
  )
}

export function QuickAddModal({ isOpen, onClose, onMudouDados }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      className="chat-quick"
      capa={{
        titulo: 'Lançamento rápido',
        texto: 'Escreva como falaria: gastei 45 no almoço. Você confere antes de registrar.',
        cor: 'roxo',
        desenho: <Pulsinho humor="feliz" tamanho={130} />,
      }}
    >
      {isOpen ? <Conteudo onMudouDados={onMudouDados} /> : null}
    </Modal>
  )
}
