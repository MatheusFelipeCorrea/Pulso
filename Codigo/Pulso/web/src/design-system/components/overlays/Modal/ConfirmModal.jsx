import { useId, useState } from 'react'
import { Lock } from 'lucide-react'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { Button } from '../../buttons/Button/Button.jsx'
import { Modal } from './Modal.jsx'

/** Texto da ação crítica: fica num componente à parte para começar vazio a cada abertura. */
const Confirmacao = ({
  onClose,
  onConfirm,
  message,
  confirmLabel,
  cancelLabel,
  critica,
  tone,
  loading,
  confirmationText,
  actions,
}) => {
  const [digitado, setDigitado] = useState('')
  const campoId = useId()
  const pode = !critica || digitado === confirmationText
  const outrasAcoes = Array.isArray(actions) && actions.length > 0 ? actions : null

  return (
    <div className="ds-confirm-modal__body">
      {message ? <p className="ds-confirm-modal__message">{message}</p> : null}

      {critica && confirmationText ? (
        <div className="ds-confirm-modal__critical">
          <label htmlFor={campoId}>Digite &apos;{confirmationText}&apos; para confirmar</label>
          <div className="ds-input-container ds-input-container--error">
            <input
              id={campoId}
              type="text"
              value={digitado}
              onChange={(e) => setDigitado(e.target.value)}
              placeholder="Digite aqui"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {!pode ? (
            <p className="ds-confirm-modal__critical-hint">
              <Lock size={14} aria-hidden="true" />
              Digite &apos;{confirmationText}&apos; para habilitar
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="ds-confirm-modal__footer">
        {outrasAcoes ? (
          <>
            {outrasAcoes.map((acao) => (
              <Button
                key={acao.label}
                variant={acao.variant === 'danger' ? 'danger' : 'secondary'}
                onClick={acao.onClick}
                disabled={loading || acao.disabled}
              >
                {acao.label}
              </Button>
            ))}
            <Button variant="outline" onClick={onClose} disabled={loading}>
              {cancelLabel}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={loading}>
              {cancelLabel}
            </Button>
            <Button
              variant={tone === 'danger' ? 'danger' : 'primary'}
              onClick={() => pode && !loading && onConfirm?.()}
              disabled={!pode || loading}
            >
              {loading ? 'Aguarde...' : confirmLabel}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

/**
 * Janela de confirmar. Vermelha quando apaga algo; âmbar quando só pede atenção.
 * `variant="critical"` com `confirmationText` pede para digitar antes de liberar.
 */
export const ConfirmModal = ({
  isOpen,
  onClose,
  title = 'Tem certeza?',
  confirmLabel = 'Excluir',
  cancelLabel = 'Cancelar',
  variant = 'default',
  tone = 'danger',
  capa,
  className,
  ...resto
}) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    size="md"
    className={className}
    capa={{
      titulo: title,
      cor: tone === 'danger' ? 'vermelho' : 'ambar',
      desenho: <Pulsinho humor={tone === 'danger' ? 'preocupado' : 'curioso'} tamanho={124} />,
      ...capa,
    }}
  >
    <Confirmacao
      {...resto}
      onClose={onClose}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      critica={variant === 'critical'}
      tone={tone}
    />
  </Modal>
)
