import { ArrowDownCircle, ArrowUpCircle, Check, Undo2, X } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Badge } from '@/design-system/components/data-display/Badge/Badge.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { previasPendentes, ROTULO_RECURSO, ROTULO_STATUS } from '@/utils/chatbotUtils.js'

const VARIANTE_STATUS = { PENDENTE: 'warning', CONFIRMADA: 'success', DESCARTADA: 'neutral', DESFEITA: 'neutral' }

const dataBr = (iso) => String(iso ?? '').split('-').reverse().join('/')

/**
 * Prévia de lançamento(s) rápido(s): nada é gravado até o usuário confirmar (RN-180).
 * Os valores exibidos vêm do servidor; esta tela só manda "confirmar", nunca os números.
 */
export function TransactionPreviewCard({ mensagem, ocupado, desfazivel, onConfirmar, onDescartar, onDesfazer }) {
  const previas = mensagem.metadados?.previas ?? []
  const pendentes = previasPendentes(mensagem.metadados)
  const podeConfirmar = pendentes.some((p) => !p.aviso || p.categoriaNome)

  return (
    <div className="chat-card" aria-label="Prévia de lançamento">
      <ul className="chat-preview__list">
        {previas.map((previa) => (
          <li key={previa.id} className={`chat-preview__item chat-preview__item--${previa.status.toLowerCase()}`}>
            <span
              className={`chat-preview__icon chat-preview__icon--${previa.tipo === 'RECEITA' ? 'in' : 'out'}`}
              aria-hidden
            >
              {previa.tipo === 'RECEITA' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
            </span>
            <div className="chat-preview__info">
              <strong className="chat-preview__desc">{previa.descricao}</strong>
              <span className="chat-muted">
                {previa.categoriaNome ?? 'Sem categoria'} · {ROTULO_RECURSO[previa.recurso] ?? previa.recurso} ·{' '}
                {dataBr(previa.data)}
              </span>
              {previa.aviso ? <span className="chat-preview__warn">{previa.aviso}</span> : null}
            </div>
            <div className="chat-preview__side">
              <strong className={previa.tipo === 'RECEITA' ? 'chat-value--in' : 'chat-value--out'}>
                {previa.tipo === 'RECEITA' ? '+' : '-'} {formatCurrency(previa.valor)}
              </strong>
              <Badge variant={VARIANTE_STATUS[previa.status] ?? 'neutral'} size="sm">
                {ROTULO_STATUS[previa.status] ?? previa.status}
              </Badge>
            </div>
          </li>
        ))}
      </ul>

      {pendentes.length > 0 ? (
        <div className="chat-card__actions">
          <Button
            size="sm"
            leftIcon={<Check size={16} />}
            onClick={() => onConfirmar(mensagem)}
            loading={ocupado}
            disabled={!podeConfirmar}
          >
            {pendentes.length > 1 ? `Confirmar ${pendentes.length} lançamentos` : 'Confirmar'}
          </Button>
          <Button size="sm" variant="outline" leftIcon={<X size={16} />} onClick={() => onDescartar(mensagem)} disabled={ocupado}>
            Descartar
          </Button>
        </div>
      ) : null}

      {desfazivel ? (
        <div className="chat-card__actions">
          <Button size="sm" variant="outline" leftIcon={<Undo2 size={16} />} onClick={() => onDesfazer(mensagem)} loading={ocupado}>
            Desfazer lançamento
          </Button>
          <span className="chat-muted">Você pode desfazer em até 24 horas.</span>
        </div>
      ) : null}
    </div>
  )
}
