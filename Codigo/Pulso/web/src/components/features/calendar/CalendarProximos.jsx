import { addDays, format, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Check } from 'lucide-react'
import { cn } from '@/design-system/utils/cn.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { reminderHasPayment } from '@/utils/reminderUtils.js'
import { Quadro } from '@/components/tela/Tela.jsx'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { IconeDoLembrete, quandoVence } from './lembretes.jsx'

const nomeDoDia = (dia, i) => (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : format(dia, 'EEEEEE', { locale: ptBR }))

/** A próxima conta em destaque e os sete dias que vêm. */
export function CalendarProximos({
  items = [],
  loading = false,
  selectedDate,
  onSelectDay,
  onMarkPaid,
  hoje = new Date(),
}) {
  const proxima = items.find((i) => !i.pago)
  const dias = Array.from({ length: 7 }, (_, i) => ({
    i,
    data: addDays(hoje, i),
    itens: items.filter((item) => Number(item.diasAteVencimento) === i),
  }))
  const total = dias.flatMap((d) => d.itens).reduce((s, i) => s + (reminderHasPayment(i) ? Number(i.valor) : 0), 0)

  if (loading)
    return (
      <div className="duas cal-proximos" aria-busy="true">
        <Skeleton variant="card" height={190} />
        <Skeleton variant="card" height={190} />
      </div>
    )

  return (
    <div className="duas cal-proximos">
      <section className="heroi cal-proxima" aria-label="A próxima conta">
        {proxima ? (
          <>
            <p className="heroi__rotulo">{proxima.diasAteVencimento < 0 ? 'Essa ficou pra trás' : 'A próxima é'}</p>
            <div className="cal-proxima__nome">
              <IconeDoLembrete categoria={proxima.categoria} estilo="claro" tamanho={48} />
              <div>
                <h2>{proxima.titulo}</h2>
                <p>{quandoVence(proxima.diasAteVencimento, proxima.dataVencimento)}</p>
              </div>
            </div>
            <div className="cal-proxima__pe">
              <strong>{reminderHasPayment(proxima) ? formatCurrency(proxima.valor) : ''}</strong>
              <button type="button" className="btn-heroi btn-heroi--claro" onClick={() => onMarkPaid?.(proxima)}>
                <Check size={18} aria-hidden="true" />
                {reminderHasPayment(proxima) ? 'Já paguei' : 'Já fiz'}
              </button>
            </div>
          </>
        ) : (
          <div className="cal-proxima__nada">
            <Pulsinho humor="dormindo" tamanho={82} />
            <div>
              <h2>Nenhuma conta à vista</h2>
              <p>Quando você anotar uma, ela aparece aqui.</p>
            </div>
          </div>
        )}
      </section>

      <Quadro
        titulo="Os próximos 7 dias"
        acao={total ? <span className="cal-saem">Saem {formatCurrency(total)}</span> : null}
      >
        <div className="cal-sete">
          {dias.map(({ data, i, itens }) => {
            const escolhido = selectedDate && isSameDay(data, selectedDate)
            const nomes = itens.map((x) => x.titulo).join(', ')
            return (
              <button
                key={i}
                type="button"
                aria-pressed={Boolean(escolhido)}
                className={cn('cal-sete__dia', escolhido && 'cal-sete__dia--ativo')}
                onClick={() => onSelectDay?.(data)}
              >
                <span className="sr-only">{`${format(data, "EEEE, d 'de' MMMM", { locale: ptBR })}${nomes ? `: ${nomes}` : ''}`}</span>
                <span aria-hidden="true">{nomeDoDia(data, i)}</span>
                <b aria-hidden="true">{format(data, 'd')}</b>
                {itens.slice(0, 2).map((item) => (
                  <IconeDoLembrete key={item.id} categoria={item.categoria} estilo="cheio" tamanho={30} />
                ))}
                {itens.length > 2 ? <small aria-hidden="true">+{itens.length - 2}</small> : null}
              </button>
            )
          })}
        </div>
      </Quadro>
    </div>
  )
}
