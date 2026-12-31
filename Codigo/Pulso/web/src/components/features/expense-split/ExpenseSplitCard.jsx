import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bell, Check, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Avatar } from '@/design-system/components/data-display/Avatar/Avatar.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { parseDateOnly } from '@/utils/dateOnly.js'
import { getPagador, getParticipantesVisiveis } from '@/utils/expenseSplitUtils.js'

const dia = (iso) => (iso ? format(parseDateOnly(iso), "d 'de' MMMM", { locale: ptBR }) : null)

/** "Você pagou, 26 de dezembro" */
// eslint-disable-next-line react-refresh/only-export-components -- frase usada também na lista de acertadas
export const quemPagou = (divisao) =>
  [getPagador(divisao) ? `${getPagador(divisao).nome} pagou` : null, dia(divisao.data)].filter(Boolean).join(', ')

export function ExpenseSplitCard({ divisao, onView, onEdit, onDelete, onMarcarPago, onCriarLembrete, marcandoId }) {
  const participantes = getParticipantesVisiveis(divisao)
  const euPaguei = Boolean(getPagador(divisao)?.ehOrganizador)
  const pagos = participantes.filter((p) => p.status === 'PAGO')
  const falta = participantes.filter((p) => p.status !== 'PAGO').reduce((s, p) => s + Number(p.valor ?? 0), 0)

  return (
    <li className="ds-card racha">
      <header className="racha__topo">
        <Tile cor={divisao.cor ?? 'roxo'} tamanho={46}>
          {resolveBadgeIcon(divisao.icone ?? 'Receipt', { size: 22 })}
        </Tile>
        <div>
          <h3>{divisao.titulo}</h3>
          <p>{quemPagou(divisao)}</p>
        </div>
        <strong>{formatCurrency(divisao.valorTotal)}</strong>
      </header>

      <div className="racha__quanto">
        <div
          className="racha__partes"
          role="progressbar"
          aria-label={`Pagamentos de ${divisao.titulo}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={participantes.length ? Math.round((pagos.length / participantes.length) * 100) : 0}
        >
          {participantes.map((p) => (
            <i key={p.id} data-pago={p.status === 'PAGO' || undefined} />
          ))}
        </div>
        <p>
          <span>
            {pagos.length} de {participantes.length} {participantes.length === 1 ? 'pago' : 'pagos'}
          </span>
          <b>{falta > 0 ? `Falta ${formatCurrency(falta)}` : 'Tudo acertado'}</b>
        </p>
      </div>

      <ul className="racha__gente">
        {participantes.map((p) => {
          const pago = p.status === 'PAGO'
          return (
            <li key={p.id}>
              <Avatar name={p.nome} size="sm" fallback="color" />
              <span>
                {p.nome}
                <small>{formatCurrency(p.valor)}</small>
              </span>
              {pago ? (
                <span className="racha__pago">
                  <Check size={17} aria-hidden="true" />
                  Pago
                </span>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={marcandoId === p.id}
                  onClick={() => onMarcarPago?.(divisao, p)}
                >
                  {euPaguei ? 'Recebi' : p.ehOrganizador ? 'Paguei' : 'Pagou'}
                  <span className="sr-only">
                    {' '}
                    {euPaguei ? `de ${p.nome}` : p.ehOrganizador ? 'minha parte' : `, ${p.nome}`}
                  </span>
                </Button>
              )}
            </li>
          )
        })}
      </ul>

      <footer className="racha__pe">
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Ver detalhes de ${divisao.titulo}`}
          onClick={() => onView?.(divisao)}
        >
          Ver detalhes
          <ChevronRight size={17} aria-hidden="true" />
        </Button>
        <span>
          {/* cobrar é dos outros: sua própria parte não entra */}
          {participantes.some((p) => p.status !== 'PAGO' && !p.ehOrganizador) ? (
            <Tooltip content="Me lembra de cobrar" bare>
              <IconButton
                variant="ghost"
                size="sm"
                ariaLabel={`Lembrar de cobrar ${divisao.titulo}`}
                icon={<Bell size={18} />}
                onClick={() => onCriarLembrete?.(divisao)}
              />
            </Tooltip>
          ) : null}
          <Tooltip content="Editar" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Editar ${divisao.titulo}`}
              icon={<Pencil size={18} />}
              onClick={() => onEdit?.(divisao)}
            />
          </Tooltip>
          <Tooltip content="Excluir" bare>
            <IconButton
              variant="ghost"
              size="sm"
              ariaLabel={`Excluir ${divisao.titulo}`}
              icon={<Trash2 size={18} />}
              onClick={() => onDelete?.(divisao)}
            />
          </Tooltip>
        </span>
      </footer>
    </li>
  )
}
