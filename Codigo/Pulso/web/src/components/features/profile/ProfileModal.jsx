import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'

/** Casca dos modais do perfil: cabeçalho, corpo e rodapé. */
export function ProfileModal({ isOpen, onClose, titulo, subtitulo, cor = 'roxo', desenho, children, rodape, onSubmit }) {
  const Corpo = onSubmit ? 'form' : 'div'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      capa={{
        titulo,
        texto: subtitulo,
        cor,
        desenho,
      }}
    >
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
        <div className="profile-modal__body">{children}</div>
        {rodape ? <footer className="profile-modal__footer">{rodape}</footer> : null}
      </Corpo>
    </Modal>
  )
}
