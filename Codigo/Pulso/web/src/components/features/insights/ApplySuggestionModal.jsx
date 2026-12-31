import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { mascararFrase } from '@/design-system/utils/valoresOcultos.js'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Lampada } from '@/components/illustrations/desenhos/Lampada.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'

/** Mostra exatamente o que será criado antes de criar. */
export function ApplySuggestionModal({ sugestao, loading = false, disabled = false, erro = null, onConfirm, onClose }) {
  return (
    <Modal
      isOpen={Boolean(sugestao)}
      onClose={loading ? undefined : onClose}
      size="md"
      capa={{
        titulo: sugestao?.titulo ?? 'Aplicar sugestão',
        texto: 'Só crio depois que você confirmar.',
        cor: 'ambar',
        desenho: <Lampada />,
      }}
    >
      {sugestao ? (
        <CorpoDaJanela
          rodape={
            <>
              <Button variant="outline" onClick={onClose} disabled={loading}>
                Cancelar
              </Button>
              <Button onClick={() => onConfirm(sugestao)} loading={loading} disabled={disabled}>
                Confirmar
              </Button>
            </>
          }
        >
          <p className="ins-texto">{mascararFrase(sugestao.texto)}</p>
          <div className="ins-acao">
            Vou fazer isso
            <strong>{sugestao.acao.resumo}</strong>
          </div>
          <p className="ds-dica">Dá pra mudar depois na tela de cada um.</p>
          {erro ? (
            <p className="pergunta__erro" role="alert">
              {erro}
            </p>
          ) : null}
        </CorpoDaJanela>
      ) : null}
    </Modal>
  )
}
