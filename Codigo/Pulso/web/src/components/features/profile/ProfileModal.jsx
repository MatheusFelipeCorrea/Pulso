import { X } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'

/** Casca dos modais do perfil: cabeçalho, corpo e rodapé. */
export function ProfileModal({ isOpen, onClose, titulo, subtitulo, children, rodape, onSubmit }) {
  const Corpo = onSubmit ? 'form' : 'div'

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <Corpo
        className="profile-modal"
        onSubmit={
          onSubmit
            ? (event) => {
                event.preventDefault()
                onSubmit()
              }
            : undefined
        }
        noValidate={onSubmit ? true : undefined}
      >
        <header className="profile-modal__header">
          <div>
            <h2>{titulo}</h2>
            {subtitulo ? <p>{subtitulo}</p> : null}
          </div>
          <IconButton variant="ghost" size="sm" ariaLabel="Fechar" icon={<X size={18} />} onClick={onClose} />
        </header>
        <div className="profile-modal__body">{children}</div>
        {rodape ? <footer className="profile-modal__footer">{rodape}</footer> : null}
      </Corpo>
    </Modal>
  )
}
