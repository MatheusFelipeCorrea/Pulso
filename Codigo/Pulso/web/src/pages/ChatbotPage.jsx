import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { History, MessageCircle } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { useChatbot } from '@/hooks/useChatbot.js'
import { ChatPanel } from '@/components/features/chatbot/ChatPanel.jsx'
import { ConversationList } from '@/components/features/chatbot/ConversationList.jsx'
import { Caderno } from '@/components/illustrations/desenhos/Caderno.jsx'

const limparPergunta = (valor) =>
  String(valor ?? '')
    .trim()
    .slice(0, 1000)

export default function ChatbotPage() {
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  // A pergunta vem de um link (ex.: "Pedir ao assistente" nos Insights): só preenche a caixa, quem envia é o usuário.
  const [perguntaDaUrl] = useState(() => limparPergunta(searchParams.get('pergunta')))
  const chat = useChatbot()

  useEffect(() => {
    if (!searchParams.has('pergunta')) return
    const restantes = new URLSearchParams(searchParams)
    restantes.delete('pergunta')
    setSearchParams(restantes, { replace: true })
  }, [searchParams, setSearchParams])

  const [listaAberta, setListaAberta] = useState(false)
  const [renomeando, setRenomeando] = useState(null)
  const [novoTitulo, setNovoTitulo] = useState('')
  const [excluindo, setExcluindo] = useState(null)
  const [salvando, setSalvando] = useState(false)

  const selecionar = (id) => {
    setListaAberta(false)
    chat.selecionar(id)
  }

  const nova = () => {
    setListaAberta(false)
    chat.novaConversa()
  }

  const abrirRenomear = (conversa) => {
    setRenomeando(conversa)
    setNovoTitulo(conversa.titulo)
  }

  const salvarTitulo = async () => {
    setSalvando(true)
    const resultado = await chat.renomear(renomeando.id, novoTitulo.trim())
    setSalvando(false)
    if (resultado.ok) setRenomeando(null)
    else toast.error(resultado.erro)
  }

  const confirmarExclusao = async () => {
    setSalvando(true)
    const resultado = await chat.excluir(excluindo.id)
    setSalvando(false)
    if (resultado.ok) {
      toast.success('Conversa excluída.')
      setExcluindo(null)
    } else {
      toast.error(resultado.erro)
    }
  }

  return (
    <div className="chatbot-page">
      <header className="chatbot-page__header">
        <div className="chatbot-page__intro">
          <span className="chatbot-page__mark" aria-hidden>
            <MessageCircle size={22} />
          </span>
          <div>
            <h1>Assistente</h1>
            <p>Tire dúvidas sobre as suas finanças e lance gastos conversando.</p>
          </div>
        </div>
        <Tooltip content={listaAberta ? 'Fechar a lista de conversas' : 'Abrir a lista de conversas'} position="bottom">
          <Button
            className="chatbot-page__history-toggle"
            variant="outline"
            leftIcon={<History size={16} />}
            onClick={() => setListaAberta((aberta) => !aberta)}
            aria-expanded={listaAberta}
          >
            Conversas
          </Button>
        </Tooltip>
      </header>

      <div className="chatbot-page__body">
        <aside className={`chatbot-page__list${listaAberta ? ' chatbot-page__list--open' : ''}`}>
          <ConversationList
            conversas={chat.conversas}
            carregando={chat.carregandoConversas}
            ativaId={chat.conversaId}
            onSelecionar={selecionar}
            onNova={nova}
            onRenomear={abrirRenomear}
            onExcluir={setExcluindo}
          />
        </aside>

        <section className="chatbot-page__chat" aria-label="Chat">
          <ChatPanel chat={chat} textoInicial={chat.chave === 0 ? perguntaDaUrl : ''} />
        </section>
      </div>

      <Modal
        isOpen={Boolean(renomeando)}
        onClose={salvando ? undefined : () => setRenomeando(null)}
        size="md"
        capa={{ titulo: 'Renomear conversa', cor: 'roxo', desenho: <Caderno /> }}
      >
        <form
          className="chat-modal"
          onSubmit={(evento) => {
            evento.preventDefault()
            if (novoTitulo.trim()) salvarTitulo()
          }}
        >
          <InputText
            label="Título"
            value={novoTitulo}
            onChange={(evento) => setNovoTitulo(evento.target.value)}
            maxLength={80}
            autoFocus
          />
          <div className="chat-modal__footer">
            <Button variant="outline" onClick={() => setRenomeando(null)} disabled={salvando}>
              Cancelar
            </Button>
            <Button type="submit" loading={salvando} disabled={!novoTitulo.trim()}>
              Salvar
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(excluindo)}
        onClose={() => setExcluindo(null)}
        onConfirm={confirmarExclusao}
        title="Excluir conversa?"
        message={
          excluindo ? `"${excluindo.titulo}" será apagada com todas as mensagens. Isso não pode ser desfeito.` : ''
        }
        confirmLabel="Excluir"
        loading={salvando}
      />
    </div>
  )
}
