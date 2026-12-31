import { X } from 'lucide-react'
import { cn } from '../../../utils/cn.js'

const CORES_DE_CAPA = ['roxo', 'laranja', 'verde', 'azul', 'rosa', 'ciano', 'ambar', 'indigo', 'vermelho', 'cinza']

/** Capa da janela: cor do assunto, desenho, título e fechar. Usada pelo Modal; raramente direto. */
export const ModalCapa = ({ titulo, texto, cor = 'roxo', desenho, onClose, rotuloFechar = 'Fechar', className }) => (
  <header
    className={cn('ds-modal-capa', className)}
    style={{ '--cor-capa': `var(--ds-mod-${CORES_DE_CAPA.includes(cor) ? cor : 'roxo'}-deep)` }}
  >
    {desenho ? (
      <div className="ds-modal-capa__desenho" aria-hidden="true">
        {desenho}
      </div>
    ) : null}
    <h2 className="ds-modal-capa__titulo">{titulo}</h2>
    {texto ? <p className="ds-modal-capa__texto">{texto}</p> : null}
    {onClose ? (
      <button type="button" className="ds-modal-capa__fechar" aria-label={rotuloFechar} onClick={onClose}>
        <X size={18} strokeWidth={2.3} aria-hidden="true" />
      </button>
    ) : null}
  </header>
)
