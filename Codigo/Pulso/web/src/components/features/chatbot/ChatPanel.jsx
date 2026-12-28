import { useToast } from '@/design-system/components/feedback/Toast/useToast.js'
import { ChatWindow } from './ChatWindow/ChatWindow.jsx'
import { ChatInput } from './ChatInput/ChatInput.jsx'

/**
 * Janela + caixa de mensagem ligadas ao estado do `useChatbot`. É usada na página, no assistente
 * flutuante e no lançamento rápido do Dashboard. `onMudouDados` avisa quando um lançamento foi
 * registrado ou desfeito, para a tela de fundo recarregar.
 */
export function ChatPanel({
  chat,
  onMudouDados,
  textoInicial = '',
  placeholder,
  apenasUltimaTroca = false,
  semCupom = false,
}) {
  const toast = useToast()

  const avisarErro = (resultado) => {
    if (!resultado.ok) toast.error(resultado.erro)
    return resultado
  }

  const aoEnviar = async (texto) => avisarErro(await chat.enviar(texto))
  const aoEnviarCupom = async (arquivo) => avisarErro(await chat.enviarCupom(arquivo))

  const aoAtalho = (atalho) => aoEnviar(atalho.mensagem)

  const aoConfirmarLancamentos = async (mensagem) => {
    const resultado = avisarErro(await chat.confirmarLancamentos(mensagem))
    if (!resultado.ok) return
    const { criados, falhas } = resultado.resultado
    if (criados > 0) {
      toast.success(criados === 1 ? 'Lançamento registrado!' : `${criados} lançamentos registrados!`)
      onMudouDados?.()
    }
    falhas.forEach((falha) => toast.error(falha.mensagem))
  }

  const aoDesfazer = async (mensagem) => {
    const resultado = avisarErro(await chat.desfazerLancamentos(mensagem))
    if (!resultado.ok) return
    toast.success('Lançamentos desfeitos.')
    onMudouDados?.()
  }

  const aoConfirmarAcao = async (mensagem) => {
    const resultado = avisarErro(await chat.confirmarAcao(mensagem))
    if (!resultado.ok) return
    toast.success('Pronto! Ação confirmada.')
    onMudouDados?.()
  }

  const aoDescartar = async (mensagem) => {
    avisarErro(await chat.descartarPendentes(mensagem))
  }

  return (
    <div className="chat-panel">
      <div className="chat-aura" aria-hidden>
        <span className="chat-aura__blob chat-aura__blob--a" />
        <span className="chat-aura__blob chat-aura__blob--b" />
        <span className="chat-aura__blob chat-aura__blob--c" />
      </div>
      <ChatWindow
        mensagens={chat.mensagens}
        carregando={chat.carregandoMensagens}
        erro={chat.erro}
        enviando={chat.enviando}
        processando={chat.processando}
        processandoIds={chat.processandoIds}
        atalhos={chat.atalhos}
        apenasUltimaTroca={apenasUltimaTroca}
        onAtalho={aoAtalho}
        onConfirmarLancamentos={aoConfirmarLancamentos}
        onDescartar={aoDescartar}
        onDesfazer={aoDesfazer}
        onConfirmarAcao={aoConfirmarAcao}
      />
      <ChatInput
        // Remonta ao trocar de conversa, para não carregar rascunho de outra.
        key={chat.chave}
        onEnviar={aoEnviar}
        onCupom={semCupom ? undefined : aoEnviarCupom}
        enviando={chat.enviando}
        disabled={Boolean(chat.erro) || Boolean(chat.carregandoMensagens)}
        textoInicial={textoInicial}
        placeholder={placeholder}
      />
    </div>
  )
}
