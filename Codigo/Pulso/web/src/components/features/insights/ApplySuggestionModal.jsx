import { Sparkles, X } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { ROTULO_TIPO_SUGESTAO } from '@/utils/insightUtils.js'

/** Confirmação do "Aplicar sugestão": mostra exatamente o que será criado antes de criar. */
export function ApplySuggestionModal({ sugestao, loading = false, disabled = false, erro = null, onConfirm, onClose }) {
  const aberto = Boolean(sugestao)
  return (
    <Modal isOpen={aberto} onClose={loading ? undefined : onClose} size="md" className="insights-modal">
      {sugestao ? (
        <>
          <header className="insights-modal__header">
            <h2 className="insights-modal__title">
              <Sparkles size={18} aria-hidden /> Aplicar sugestão
            </h2>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel="Fechar"
              icon={<X size={18} />}
              onClick={onClose}
              disabled={loading}
            />
          </header>
          <div className="insights-modal__body">
            <span className="insights-chip">{ROTULO_TIPO_SUGESTAO[sugestao.tipo] ?? 'Sugestão'}</span>
            <h3 className="insights-modal__suggestion">{sugestao.titulo}</h3>
            <p className="insights-text">{sugestao.texto}</p>
            <div className="insights-modal__action">
              <span className="insights-modal__action-label">O que será feito</span>
              <strong>{sugestao.acao.resumo}</strong>
            </div>
            <p className="insights-note">
              Nada é criado sem a sua confirmação. Você poderá editar depois na tela correspondente.
            </p>
            {erro ? (
              <p className="insights-modal__error" role="alert">
                {erro}
              </p>
            ) : null}
          </div>
          <footer className="insights-modal__footer">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button onClick={() => onConfirm(sugestao)} loading={loading} disabled={disabled}>
              Confirmar
            </Button>
          </footer>
        </>
      ) : null}
    </Modal>
  )
}
