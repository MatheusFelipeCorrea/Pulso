import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { History } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { ConfirmModal } from '@/design-system/components/overlays/Modal/ConfirmModal.jsx'
import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { useChatbot } from '@/hooks/useChatbot.js'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { Tela } from '@/components/tela/Tela.jsx'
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
      toast.success('Conversa excluída')
      setExcluindo(null)
    } else {
      toast.error(resultado.erro)
    }
  }

  return (
    <Tela
      titulo="Assistente"
      className="assistente"
      acoes={
        <Button
          className="assistente__abrir"
          variant="outline"
          leftIcon={<History size={18} />}
          onClick={() => setListaAberta((aberta) => !aberta)}
          aria-expanded={listaAberta}
        >
          Conversas
        </Button>
      }
    >
      <div className="assistente__corpo">
        <aside className={`ds-card assistente__lista${listaAberta ? ' assistente__lista--aberta' : ''}`}>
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
        <section className="ds-card assistente__papo" aria-label="Chat">
          <ChatPanel chat={chat} textoInicial={chat.chave === 0 ? perguntaDaUrl : ''} />
        </section>
      </div>

      <Modal
        isOpen={Boolean(renomeando)}
        onClose={salvando ? undefined : () => setRenomeando(null)}
        size="md"
        capa={{ titulo: 'Renomear conversa', cor: 'roxo', desenho: <Caderno /> }}
      >
        <CorpoDaJanela
          onSubmit={(evento) => {
            evento.preventDefault()
            if (novoTitulo.trim()) salvarTitulo()
          }}
          rodape={
            <>
              <Button variant="outline" onClick={() => setRenomeando(null)} disabled={salvando}>
                Cancelar
              </Button>
              <Button type="submit" loading={salvando} disabled={!novoTitulo.trim()}>
                Salvar
              </Button>
            </>
          }
        >
          <InputText
            label="Nome da conversa"
            value={novoTitulo}
            onChange={(evento) => setNovoTitulo(evento.target.value)}
            maxLength={80}
            autoFocus
          />
        </CorpoDaJanela>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(excluindo)}
        onClose={() => setExcluindo(null)}
        onConfirm={confirmarExclusao}
        title="Excluir conversa?"
        message={excluindo ? `"${excluindo.titulo}" some com todas as mensagens.` : ''}
        confirmLabel="Excluir"
        loading={salvando}
      />
    </Tela>
  )
}
