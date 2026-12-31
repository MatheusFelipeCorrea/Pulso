import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'

/** Casca das janelas do perfil: capa, corpo, erro e rodapé. */
export function ProfileModal({ onClose, titulo, subtitulo, cor = 'roxo', desenho, erro, children, rodape, onSubmit }) {
  return (
    <Modal isOpen onClose={onClose} size="md" capa={{ titulo, texto: subtitulo, cor, desenho }}>
      <CorpoDaJanela
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
        rodape={rodape}
      >
        {children}
        {erro ? (
          <p className="pergunta__erro" role="alert">
            {erro}
          </p>
        ) : null}
      </CorpoDaJanela>
    </Modal>
  )
}
