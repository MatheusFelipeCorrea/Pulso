import { useEffect, useRef, useState } from 'react'
import { Camera, SendHorizontal } from 'lucide-react'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Textarea } from '@/design-system/components/inputs/Textarea/Textarea.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { MAX_CARACTERES } from '@/utils/chatbotUtils.js'

/**
 * Caixa de mensagem: Enter envia, Shift+Enter quebra a linha. A foto do cupom entra por um input de
 * arquivo escondido (acessível pelo botão de câmera). Se o envio falhar, o texto volta para a caixa.
 */
export function ChatInput({ onEnviar, onCupom, disabled = false, enviando = false, textoInicial = '', placeholder }) {
  const [texto, setTexto] = useState(textoInicial)
  const arquivoRef = useRef(null)
  const areaRef = useRef(null)
  const bloqueado = disabled || enviando
  const vazio = texto.trim().length === 0

  useEffect(() => {
    const campo = areaRef.current
    if (!campo) return
    campo.style.height = 'auto'
    campo.style.height = `${Math.min(campo.scrollHeight, 120)}px`
  }, [texto])

  const enviar = async () => {
    if (bloqueado || vazio) return
    const conteudo = texto
    setTexto('')
    const resultado = await onEnviar(conteudo)
    if (resultado && resultado.ok === false) setTexto((atual) => (atual ? atual : conteudo))
  }

  const aoTeclar = (evento) => {
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.nativeEvent?.isComposing) {
      evento.preventDefault()
      enviar()
    }
  }

  const aoEscolherFoto = (evento) => {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (arquivo && onCupom) onCupom(arquivo)
  }

  return (
    <form
      className="chat-input"
      onSubmit={(evento) => {
        evento.preventDefault()
        enviar()
      }}
    >
      <div className="chat-input__bar">
        {onCupom ? (
          <>
            <input
              ref={arquivoRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              tabIndex={-1}
              aria-label="Foto do cupom"
              onChange={aoEscolherFoto}
            />
            <Tooltip position="top" content="Enviar foto de um cupom">
              <IconButton
                variant="ghost"
                size="md"
                tooltip={false}
                ariaLabel="Enviar foto de cupom"
                icon={<Camera size={18} />}
                onClick={() => arquivoRef.current?.click()}
                disabled={bloqueado}
              />
            </Tooltip>
          </>
        ) : null}
        <div className="chat-input__field">
          <Textarea
            ref={areaRef}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            onKeyDown={aoTeclar}
            placeholder={placeholder ?? 'Pergunte algo ou diga "gastei 45 no almoço"'}
            maxLength={MAX_CARACTERES}
            rows={1}
            resize="none"
            disabled={disabled}
            aria-label="Mensagem para o assistente"
          />
        </div>
        <IconButton
          type="submit"
          variant="primary"
          size="md"
          ariaLabel="Enviar mensagem"
          icon={<SendHorizontal size={18} />}
          loading={enviando}
          disabled={disabled || vazio}
        />
      </div>
    </form>
  )
}
