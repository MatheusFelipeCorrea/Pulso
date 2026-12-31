import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { cn } from '@/design-system/utils/cn.js'
import { formatGroupChatTimestamp } from '@/utils/groupDetailUtils.js'
import { nomeNoGrupo } from '../aparencia.js'

const NENHUMA = []

function falarDigitando(nomes) {
  const quem = nomes.map((nome) => nomeNoGrupo({ nome }))
  if (quem.length === 1) return `${quem[0]} tá escrevendo`
  return quem.length === 2 ? `${quem[0]} e ${quem[1]} tão escrevendo` : 'Tem gente escrevendo'
}

export function GroupConversa({
  mensagens = NENHUMA,
  meuId,
  onSend,
  sending = false,
  onLoadOlder,
  hasOlder = false,
  loadingOlder = false,
  digitando = NENHUMA,
  onTyping,
  rascunho = '',
  onRascunho,
}) {
  const [texto, setTextoLocal] = useState(rascunho)
  // guardado na tela do grupo: trocar de parte e voltar não apaga o que tava escrito
  const setTexto = (valor) => {
    setTextoLocal(valor)
    onRascunho?.(valor)
  }
  const digitado = useRef('')
  const lista = useRef(null)
  const alturaAntes = useRef(0)
  const primeira = mensagens[0]?.id
  const ultima = mensagens.at(-1)?.id

  // mensagem nova desce até ela; as antigas entram em cima sem tirar a pessoa do lugar
  useLayoutEffect(() => {
    const el = lista.current
    if (el && alturaAntes.current) el.scrollTop += el.scrollHeight - alturaAntes.current
    alturaAntes.current = 0
  }, [primeira])
  useEffect(() => {
    const el = lista.current
    if (el) el.scrollTop = el.scrollHeight
  }, [ultima])

  const enviar = async (event) => {
    event.preventDefault()
    const conteudo = texto.trim()
    if (!conteudo || sending) return
    // limpa já: o que a pessoa escrever enquanto envia é a próxima mensagem
    digitado.current = ''
    setTexto('')
    try {
      await onSend?.(conteudo)
    } catch {
      // o aviso aparece na tela do grupo, e o texto volta para tentar de novo
      setTexto([conteudo, digitado.current].filter(Boolean).join(' '))
    }
  }

  return (
    <section className="ds-card conversa" aria-label="Conversa do grupo">
      {mensagens.length ? (
        <div ref={lista} className="conversa__rola" tabIndex={0} role="log" aria-label="Mensagens">
          <ul className="conversa__lista">
            {hasOlder ? (
              <li className="conversa__antes">
                <Button
                  variant="ghost"
                  size="sm"
                  loading={loadingOlder}
                  onClick={() => {
                    alturaAntes.current = lista.current?.scrollHeight ?? 0
                    onLoadOlder?.()
                  }}
                >
                  Ver mensagens antigas
                </Button>
              </li>
            ) : null}
            {mensagens.map((m, i) => {
              const minha = Boolean(meuId) && m.usuarioId === meuId
              const nome = nomeNoGrupo({ nome: m.nome, souEu: minha })
              const seguida = mensagens[i - 1]?.usuarioId === m.usuarioId && Boolean(m.usuarioId)
              return (
                <li key={m.id} className={cn(minha && 'conversa__minha', seguida && 'conversa__seguida')}>
                  {minha || seguida ? null : <Avatar name={nome} src={m.urlAvatar} size="sm" fallback="color" />}
                  <div>
                    <span className={minha || seguida ? 'sr-only' : 'conversa__nome'}>{nome}</span>
                    <p>{m.conteudo}</p>
                    <time dateTime={m.criadoEm}>{formatGroupChatTimestamp(m.criadoEm)}</time>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <div className="conversa__vazia">
          <Pulsinho humor="feliz" tamanho={110} />
          <p>Ninguém falou nada ainda. Começa com um oi.</p>
        </div>
      )}
      <p className="conversa__digitando" aria-live="polite">
        {digitando.length ? falarDigitando(digitando) : ''}
      </p>
      <form onSubmit={enviar}>
        <InputText
          aria-label="Escrever mensagem"
          placeholder="Escreve pra galera"
          value={texto}
          maxLength={2000}
          autoComplete="off"
          onChange={(e) => {
            digitado.current = e.target.value
            setTexto(e.target.value)
            if (e.target.value.trim()) onTyping?.()
          }}
        />
        <IconButton
          type="submit"
          variant="primary"
          ariaLabel="Enviar mensagem"
          icon={<SendHorizontal size={20} />}
          loading={sending}
          disabled={!texto.trim()}
        />
      </form>
    </section>
  )
}
