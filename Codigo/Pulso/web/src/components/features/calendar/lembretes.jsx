import { Check, CheckCircle2, Cloud, Pencil, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Linha } from '@/components/tela/Linha.jsx'
import { getReminderCategoryMeta, ReminderCategoryIcon } from '@/utils/reminderCategories.jsx'
import { getReminderMarkLabel, reminderHasPayment } from '@/utils/reminderUtils.js'

// eslint-disable-next-line react-refresh/only-export-components -- funções puras testadas junto do componente
export function quandoVence(dias, data) {
  const dia = data ? `, dia ${format(parseISO(data), 'd')}` : ''
  if (dias == null) return data ? format(parseISO(data), 'dd/MM/yyyy') : ''
  if (dias === 0) return 'Hoje'
  if (dias === 1) return `Amanhã${dia}`
  if (dias < 0) return `Venceu há ${Math.abs(dias)} ${dias === -1 ? 'dia' : 'dias'}${dia}`
  return `Em ${dias} dias${dia}`
}

// eslint-disable-next-line react-refresh/only-export-components -- funções puras testadas junto do componente
export function agruparLembretes(itens) {
  const partes = [
    { id: 'atrasadas', titulo: 'Atrasadas', cabe: (d) => d < 0 },
    { id: 'semana', titulo: 'Próximos 7 dias', cabe: (d) => d >= 0 && d <= 7 },
    { id: 'depois', titulo: 'Depois', cabe: (d) => d > 7 && d <= 30 },
    { id: 'frente', titulo: 'Mais pra frente', cabe: (d) => d > 30 },
  ]
  return partes
    .map(({ cabe, ...parte }) => {
      const lista = itens.filter((i) => cabe(Number(i.diasAteVencimento)))
      return { ...parte, lista, total: lista.reduce((s, i) => s + (reminderHasPayment(i) ? Number(i.valor) : 0), 0) }
    })
    .filter((parte) => parte.lista.length)
}

export function IconeDoLembrete({ categoria, ...tile }) {
  return (
    <Tile cor={getReminderCategoryMeta(categoria).color} {...tile}>
      <ReminderCategoryIcon categoria={categoria} size={18} />
    </Tile>
  )
}

/** Um lembrete com tudo que dá pra fazer nele. */
export function LinhaDeLembrete({ item, noDia, onEdit, onDelete, onMarkPaid }) {
  const pago = reminderHasPayment(item)
  return (
    <Linha
      as="li"
      className="cal-lembrete"
      icone={<IconeDoLembrete categoria={item.categoria} />}
      nome={item.titulo}
      apoio={
        <>
          {[noDia ? null : quandoVence(item.diasAteVencimento, item.dataVencimento), item.horaLembrete]
            .filter(Boolean)
            .join(', ')}
          {item.sincronizado ? (
            <span className="cal-lembrete__google">
              <Cloud size={14} role="img" aria-label="No Google Agenda" />
            </span>
          ) : null}
        </>
      }
      valor={pago ? formatCurrency(item.valor) : null}
    >
      <span className="cal-lembrete__acoes">
        {item.pago ? (
          <span className="cal-lembrete__pago">
            <CheckCircle2 size={17} aria-hidden="true" />
            {pago ? 'Pago' : 'Feito'}
          </span>
        ) : (
          <IconButton
            variant="ghost"
            className="cal-lembrete__marcar"
            ariaLabel={`${getReminderMarkLabel(item)}: ${item.titulo}`}
            icon={<Check size={19} />}
            onClick={() => onMarkPaid?.(item)}
          />
        )}
        <IconButton
          variant="ghost"
          ariaLabel={`Editar ${item.titulo}`}
          icon={<Pencil size={17} />}
          onClick={() => onEdit?.(item)}
        />
        <IconButton
          variant="ghost"
          ariaLabel={`Excluir ${item.titulo}`}
          icon={<Trash2 size={17} />}
          onClick={() => onDelete?.(item)}
        />
      </span>
    </Linha>
  )
}
