/** Atalhos escolhidos pelo servidor conforme o perfil do usuário (RF-221). Clicar envia a pergunta. */
export function ChatShortcuts({ atalhos = [], onEscolher, disabled = false }) {
  if (!atalhos.length) return null
  return (
    <ul className="chat-shortcuts" aria-label="Atalhos">
      {atalhos.map((atalho) => (
        <li key={atalho.id}>
          <button type="button" className="chat-shortcuts__chip" onClick={() => onEscolher(atalho)} disabled={disabled}>
            {atalho.rotulo}
          </button>
        </li>
      ))}
    </ul>
  )
}
